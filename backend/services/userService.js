const bcrypt = require('bcryptjs');
const { query, queryOne } = require('../config/db');
const { HttpError } = require('../utils/http');
const { publicUser } = require('../middleware/auth');

async function findByEmail(email) {
  return queryOne('SELECT * FROM users WHERE email = ?', [String(email).toLowerCase()]);
}

async function createUser({ name, email, password, role = 'USER', departmentId = null }) {
  const existing = await findByEmail(email);
  if (existing) throw new HttpError(409, 'An account with this email already exists');
  const hash = await bcrypt.hash(password, 10);
  const result = await query(
    'INSERT INTO users (name, email, password, role, department_id) VALUES (?, ?, ?, ?, ?)',
    [name.trim(), String(email).toLowerCase().trim(), hash, role, departmentId]
  );
  const id = result.insertId;
  return queryOne('SELECT id, name, email, role, department_id, created_at FROM users WHERE id = ?', [id]);
}

async function verifyPassword(email, password) {
  const user = await findByEmail(email);
  if (!user) throw new HttpError(401, 'Invalid email or password');
  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new HttpError(401, 'Invalid email or password');
  return publicUser(user);
}

module.exports = { findByEmail, createUser, verifyPassword };
