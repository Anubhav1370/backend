const { query, queryOne, isMysql } = require('../config/db');
const { HttpError } = require('../utils/http');

const STAFF_SQL = `
  SELECT s.*, d.name AS department_name, d.code AS department_code
  FROM staff_members s
  JOIN departments d ON d.id = s.department_id
`;

function mapStaff(row) {
  return {
    id: row.id,
    departmentId: row.department_id,
    departmentName: row.department_name,
    departmentCode: row.department_code,
    name: row.name,
    email: row.email,
    designation: row.designation,
    phone: row.phone,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function listStaff(filters = {}) {
  const where = [];
  const params = [];
  if (filters.department_id) {
    where.push('s.department_id = ?');
    params.push(filters.department_id);
  }
  if (filters.active === 'true' || filters.active === 'false') {
    where.push('s.is_active = ?');
    params.push(filters.active === 'true' ? 1 : 0);
  }
  if (filters.q) {
    const search = String(filters.q).trim();
    if (search.length > 100) throw new HttpError(400, 'Staff search must be 100 characters or fewer');
    where.push('(s.name LIKE ? OR s.email LIKE ? OR s.designation LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  const sql = STAFF_SQL + (where.length ? ` WHERE ${where.join(' AND ')}` : '') +
    ' ORDER BY d.name, s.name';
  const rows = await query(sql, params);
  return rows.map(mapStaff);
}

async function createStaff(body) {
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const designation = String(body.designation || '').trim();
  const phone = String(body.phone || '').trim() || null;
  const departmentId = body.department_id || body.departmentId;

  if (name.length < 2 || name.length > 100) throw new HttpError(400, 'Staff name must be between 2 and 100 characters');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'A valid staff email is required');
  if (designation.length < 2 || designation.length > 100) throw new HttpError(400, 'Designation must be between 2 and 100 characters');
  if (phone && phone.length > 30) throw new HttpError(400, 'Phone must be 30 characters or fewer');
  if (!departmentId) throw new HttpError(400, 'Department is required');

  const department = await queryOne('SELECT id FROM departments WHERE id = ?', [departmentId]);
  if (!department) throw new HttpError(400, 'Invalid department');
  const duplicate = await queryOne('SELECT id FROM staff_members WHERE email = ?', [email]);
  if (duplicate) throw new HttpError(409, 'A staff member with this email already exists');

  const result = await query(
    'INSERT INTO staff_members (department_id, name, email, designation, phone) VALUES (?, ?, ?, ?, ?)',
    [departmentId, name, email, designation, phone]
  );
  const row = await queryOne(STAFF_SQL + ' WHERE s.id = ?', [result.insertId]);
  return mapStaff(row);
}

async function setStaffActive(id, active) {
  if (!id || Number.isNaN(Number(id))) throw new HttpError(400, 'Invalid staff ID');
  if (typeof active !== 'boolean') throw new HttpError(400, 'Active must be true or false');
  const existing = await queryOne('SELECT id FROM staff_members WHERE id = ?', [id]);
  if (!existing) throw new HttpError(404, 'Staff member not found');
  const stamp = isMysql() ? 'NOW()' : "datetime('now')";
  await query(`UPDATE staff_members SET is_active = ?, updated_at = ${stamp} WHERE id = ?`, [active ? 1 : 0, id]);
  const row = await queryOne(STAFF_SQL + ' WHERE s.id = ?', [id]);
  return mapStaff(row);
}

async function countStaff() {
  const row = await queryOne('SELECT COUNT(*) AS total FROM staff_members WHERE is_active = 1');
  return Number(row.total || 0);
}

module.exports = { listStaff, createStaff, setStaffActive, countStaff };
