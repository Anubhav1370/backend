const jwt = require('jsonwebtoken');
const { queryOne } = require('../config/db');
const { fail } = require('../utils/http');

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET || 'dev-jwt-secret-change-me',
    { expiresIn: '7d' }
  );
}

function verifyToken(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return fail(res, 'Access denied. No token provided.', 401);
  }
  try {
    const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET || 'dev-jwt-secret-change-me');
    req.auth = decoded;
    next();
  } catch {
    return fail(res, 'Invalid or expired token.', 401);
  }
}

async function attachUser(req, res, next) {
  try {
    const user = await queryOne(
      'SELECT id, name, email, role, department_id, created_at FROM users WHERE id = ?',
      [req.auth.id]
    );
    if (!user) return fail(res, 'User not found. Please login again.', 401);
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

function requireAuth(req, res, next) {
  verifyToken(req, res, () => attachUser(req, res, next));
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return fail(res, 'You are not authorized to perform this action', 403);
    }
    next();
  };
}

function publicUser(user) {
  if (!user) return null;
  const { password, ...safe } = user;
  return safe;
}

module.exports = { signToken, verifyToken, attachUser, requireAuth, requireRole, publicUser };
