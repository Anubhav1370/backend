const { query, queryOne, isMysql } = require('../config/db');
const { HttpError } = require('../utils/http');
const { CATEGORIES, PRIORITIES, STATUSES } = require('../config/constants');

function mapComplaint(row) {
  if (!row) return null;
  return {
    id: row.id,
    complaintNumber: row.complaint_number,
    userId: row.user_id,
    departmentId: row.department_id,
    title: row.title,
    description: row.description,
    category: row.category,
    priority: row.priority,
    status: row.status,
    attachmentUrl: row.attachment_url && row.attachment_url.startsWith('/uploads/')
      ? `/api/complaints/${row.id}/attachment`
      : row.attachment_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    userName: row.user_name || undefined,
    userEmail: row.user_email || undefined,
    departmentName: row.department_name || undefined,
    departmentCode: row.department_code || undefined,
    assignedStaffId: row.assigned_staff_id || null,
    assignedStaffName: row.assigned_staff_name || undefined,
    assignedStaffEmail: row.assigned_staff_email || undefined,
    assignedStaffDesignation: row.assigned_staff_designation || undefined,
    departmentHeadName: row.department_head_name || undefined,
    departmentHeadEmail: row.department_head_email || undefined
  };
}

function mapComment(row) {
  return {
    id: row.id,
    complaintId: row.complaint_id,
    userId: row.user_id,
    comment: row.comment,
    createdAt: row.created_at,
    author: row.author_name,
    authorRole: row.author_role
  };
}

async function nextComplaintNumber() {
  const year = new Date().getFullYear();
  const prefix = `GRV-${year}-`;
  const row = await queryOne(
    'SELECT complaint_number FROM complaints WHERE complaint_number LIKE ? ORDER BY complaint_number DESC LIMIT 1',
    [`${prefix}%`]
  );
  let seq = 1;
  if (row && row.complaint_number) {
    const n = parseInt(String(row.complaint_number).slice(-5), 10);
    if (!Number.isNaN(n)) seq = n + 1;
  }
  return `${prefix}${String(seq).padStart(5, '0')}`;
}

const LIST_SQL = `
  SELECT c.*, u.name AS user_name, u.email AS user_email,
         d.name AS department_name, d.code AS department_code,
         sm.name AS assigned_staff_name, sm.email AS assigned_staff_email,
         sm.designation AS assigned_staff_designation, sm.user_id AS assigned_staff_user_id,
         dh.name AS department_head_name, dh.email AS department_head_email
  FROM complaints c
  JOIN users u ON u.id = c.user_id
  LEFT JOIN departments d ON d.id = c.department_id
  LEFT JOIN staff_members sm ON sm.id = c.assigned_staff_id
  LEFT JOIN staff_members dh ON dh.department_id = c.department_id AND dh.is_department_head = 1 AND dh.is_active = 1
`;

function assertCanView(user, complaint) {
  if (!complaint) throw new HttpError(404, 'Complaint not found');
  if (user.role === 'ADMIN') return;
  if (user.role === 'DEPARTMENT_HEAD' && Number(complaint.department_id) === Number(user.department_id)) return;
  if (user.role === 'STAFF' && Number(complaint.assigned_staff_user_id) === Number(user.id)) return;
  if (Number(complaint.user_id) !== Number(user.id)) {
    throw new HttpError(403, 'You are not authorized to access this complaint');
  }
}

async function listComplaints(user, filters = {}) {
  const where = [];
  const params = [];
  if (user.role === 'USER') {
    where.push('c.user_id = ?');
    params.push(user.id);
  } else if (user.role === 'DEPARTMENT_HEAD') {
    where.push('c.department_id = ?');
    params.push(user.department_id);
  } else if (user.role === 'STAFF') {
    where.push('sm.user_id = ?');
    params.push(user.id);
  }
  if (filters.status) {
    if (!STATUSES.includes(filters.status)) throw new HttpError(400, 'Invalid status');
    where.push('c.status = ?');
    params.push(filters.status);
  }
  if (filters.priority) {
    if (!PRIORITIES.includes(filters.priority)) throw new HttpError(400, 'Invalid priority');
    where.push('c.priority = ?');
    params.push(filters.priority);
  }
  if (filters.category) {
    if (!CATEGORIES.includes(filters.category)) throw new HttpError(400, 'Invalid category');
    where.push('c.category = ?');
    params.push(filters.category);
  }
  if (filters.department_id) {
    where.push('c.department_id = ?');
    params.push(filters.department_id);
  }
  if (filters.q) {
    where.push('(c.complaint_number LIKE ? OR c.title LIKE ?)');
    const like = `%${filters.q}%`;
    params.push(like, like);
  }
  const sql = LIST_SQL + (where.length ? ` WHERE ${where.join(' AND ')}` : '') + ' ORDER BY c.updated_at DESC';
  const rows = await query(sql, params);
  return rows.map(mapComplaint);
}

async function getComplaintEntity(id) {
  if (!id || Number.isNaN(Number(id))) throw new HttpError(400, 'Invalid complaint ID');
  return queryOne(LIST_SQL + ' WHERE c.id = ?', [id]);
}

async function getComplaintForUser(user, id) {
  const row = await getComplaintEntity(id);
  assertCanView(user, row);
  const comments = await query(
    `SELECT cc.*, u.name AS author_name, u.role AS author_role
     FROM complaint_comments cc
     JOIN users u ON u.id = cc.user_id
     WHERE cc.complaint_id = ?
     ORDER BY cc.created_at ASC`,
    [id]
  );
  return { ...mapComplaint(row), comments: comments.map(mapComment) };
}

async function getAttachmentForUser(user, id) {
  const row = await getComplaintEntity(id);
  assertCanView(user, row);
  return row.attachment_url;
}

async function createComplaint(user, body, attachmentUrl) {
  const title = String(body.title || '').trim();
  const description = String(body.description || '').trim();
  const category = body.category;
  const priority = body.priority || 'MEDIUM';
  if (!title) throw new HttpError(400, 'Title is required');
  if (!description) throw new HttpError(400, 'Description is required');
  if (title.length > 200) throw new HttpError(400, 'Title must be 200 characters or fewer');
  if (description.length > 10000) throw new HttpError(400, 'Description must be 10,000 characters or fewer');
  if (!CATEGORIES.includes(category)) throw new HttpError(400, 'Invalid category');
  if (!PRIORITIES.includes(priority)) throw new HttpError(400, 'Invalid priority');

  let departmentId = body.department_id || body.departmentId || null;
  if (departmentId === '') departmentId = null;
  if (departmentId) {
    const dept = await queryOne('SELECT id FROM departments WHERE id = ?', [departmentId]);
    if (!dept) throw new HttpError(400, 'Invalid department');
  }

  const number = await nextComplaintNumber();
  const result = await query(
    `INSERT INTO complaints
      (complaint_number, user_id, department_id, title, description, category, priority, status, attachment_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN', ?)`,
    [number, user.id, departmentId, title, description, category, priority, attachmentUrl || null]
  );
  return getComplaintForUser(user, result.insertId);
}

async function updateStatus(user, id, status) {
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid status');
  const row = await getComplaintEntity(id);
  assertCanView(user, row);
  if (!['ADMIN', 'DEPARTMENT_HEAD', 'STAFF'].includes(user.role)) throw new HttpError(403, 'You cannot change complaint status');
  if (user.role === 'STAFF' && !['IN_PROGRESS', 'RESOLVED'].includes(status)) {
    throw new HttpError(403, 'Staff can mark assigned work IN PROGRESS or RESOLVED');
  }
  const stamp = isMysql() ? 'NOW()' : "datetime('now')";
  await query(`UPDATE complaints SET status = ?, updated_at = ${stamp} WHERE id = ?`, [status, id]);
  return getComplaintForUser(user, id);
}

async function updatePriority(user, id, priority) {
  if (user.role !== 'ADMIN') throw new HttpError(403, 'Only administrators can change complaint priority');
  if (!PRIORITIES.includes(priority)) throw new HttpError(400, 'Invalid priority');
  const row = await getComplaintEntity(id);
  if (!row) throw new HttpError(404, 'Complaint not found');
  const stamp = isMysql() ? 'NOW()' : "datetime('now')";
  await query(`UPDATE complaints SET priority = ?, updated_at = ${stamp} WHERE id = ?`, [priority, id]);
  return getComplaintForUser(user, id);
}

async function updateComplaint(user, id, body) {
  if (user.role !== 'ADMIN') throw new HttpError(403, 'Only administrators can update complaints');
  const row = await getComplaintEntity(id);
  if (!row) throw new HttpError(404, 'Complaint not found');
  const title = body.title != null ? String(body.title).trim() : row.title;
  const description = body.description != null ? String(body.description).trim() : row.description;
  const category = body.category || row.category;
  const priority = body.priority || row.priority;
  const status = body.status || row.status;
  let departmentId = body.department_id != null ? body.department_id : row.department_id;
  if (departmentId === '') departmentId = null;
  if (departmentId) {
    const department = await queryOne('SELECT id FROM departments WHERE id = ?', [departmentId]);
    if (!department) throw new HttpError(400, 'Invalid department');
  }
  if (!title || !description) throw new HttpError(400, 'Title and description are required');
  if (!CATEGORIES.includes(category)) throw new HttpError(400, 'Invalid category');
  if (!PRIORITIES.includes(priority)) throw new HttpError(400, 'Invalid priority');
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid status');
  const stamp = isMysql() ? 'NOW()' : "datetime('now')";
  const departmentChanged = Number(departmentId || 0) !== Number(row.department_id || 0);
  await query(
    `UPDATE complaints SET title = ?, description = ?, category = ?, priority = ?, status = ?, department_id = ?,
      assigned_staff_id = ?, updated_at = ${stamp} WHERE id = ?`,
    [title, description, category, priority, status, departmentId, departmentChanged ? null : row.assigned_staff_id, id]
  );
  if (departmentChanged) {
    const department = departmentId
      ? await queryOne('SELECT name FROM departments WHERE id = ?', [departmentId])
      : null;
    const routingUpdate = department
      ? `Routed to the ${department.name} department queue for head review and employee assignment.`
      : 'Returned to the unassigned administrator queue.';
    await query(
      'INSERT INTO complaint_comments (complaint_id, user_id, comment) VALUES (?, ?, ?)',
      [id, user.id, routingUpdate]
    );
  }
  return getComplaintForUser(user, id);
}

async function updateOwnContent(user, id, body = {}) {
  if (user.role !== 'USER') {
    throw new HttpError(403, 'Only the complaint requester can edit complaint content');
  }

  const allowedFields = new Set(['title', 'description']);
  const receivedFields = Object.keys(body || {});
  if (receivedFields.length === 0) {
    throw new HttpError(400, 'Provide a title or description to update');
  }
  if (receivedFields.some((field) => !allowedFields.has(field))) {
    throw new HttpError(400, 'Users may only edit the complaint title and description');
  }

  const row = await getComplaintEntity(id);
  assertCanView(user, row);
  if (!['OPEN', 'IN_PROGRESS'].includes(row.status)) {
    throw new HttpError(403, 'Complaint content cannot be edited after it is resolved or closed');
  }

  const title = body.title != null ? String(body.title).trim() : row.title;
  const description = body.description != null ? String(body.description).trim() : row.description;
  if (!title) throw new HttpError(400, 'Title is required');
  if (!description) throw new HttpError(400, 'Description is required');
  if (title.length > 200) throw new HttpError(400, 'Title must be 200 characters or fewer');
  if (description.length > 10000) throw new HttpError(400, 'Description must be 10,000 characters or fewer');

  const stamp = isMysql() ? 'NOW()' : "datetime('now')";
  await query(
    `UPDATE complaints SET title = ?, description = ?, updated_at = ${stamp} WHERE id = ?`,
    [title, description, id]
  );
  await query(
    'INSERT INTO complaint_comments (complaint_id, user_id, comment) VALUES (?, ?, ?)',
    [id, user.id, 'Complaint title and description were updated by the requester.']
  );
  return getComplaintForUser(user, id);
}

async function addComment(user, id, text) {
  const comment = String(text || '').trim();
  if (comment.length < 3) throw new HttpError(400, 'Comment is required');
  if (comment.length > 5000) throw new HttpError(400, 'Comment must be 5,000 characters or fewer');
  const row = await getComplaintEntity(id);
  assertCanView(user, row);
  if (!['ADMIN', 'DEPARTMENT_HEAD', 'STAFF'].includes(user.role)) throw new HttpError(403, 'Only workflow staff can add updates');
  await query('INSERT INTO complaint_comments (complaint_id, user_id, comment) VALUES (?, ?, ?)', [id, user.id, comment]);
  const stamp = isMysql() ? 'NOW()' : "datetime('now')";
  await query(`UPDATE complaints SET updated_at = ${stamp} WHERE id = ?`, [id]);
  return getComplaintForUser(user, id);
}

async function listAssignableStaff(user, id) {
  const row = await getComplaintEntity(id);
  assertCanView(user, row);
  if (!['ADMIN', 'DEPARTMENT_HEAD'].includes(user.role)) throw new HttpError(403, 'Only a department head can assign staff');
  if (!row.department_id) return [];
  const rows = await query(
    `SELECT id, name, email, designation FROM staff_members
     WHERE department_id = ? AND is_active = 1 AND is_department_head = 0 ORDER BY name`,
    [row.department_id]
  );
  return rows;
}

async function assignStaff(user, id, staffId) {
  const row = await getComplaintEntity(id);
  assertCanView(user, row);
  if (user.role !== 'DEPARTMENT_HEAD') throw new HttpError(403, 'Only the department head can assign an employee');
  if (!row.department_id) throw new HttpError(400, 'Admin must assign a department first');
  const staff = await queryOne(
    `SELECT id, name FROM staff_members WHERE id = ? AND department_id = ?
     AND is_active = 1 AND is_department_head = 0`,
    [staffId, row.department_id]
  );
  if (!staff) throw new HttpError(400, 'Select an active employee from this department');
  const stamp = isMysql() ? 'NOW()' : "datetime('now')";
  await query(`UPDATE complaints SET assigned_staff_id = ?, status = 'IN_PROGRESS', updated_at = ${stamp} WHERE id = ?`, [staff.id, id]);
  await query('INSERT INTO complaint_comments (complaint_id, user_id, comment) VALUES (?, ?, ?)', [id, user.id, `Assigned to ${staff.name} for action.`]);
  return getComplaintForUser(user, id);
}

async function deleteComplaint(user, id) {
  const row = await getComplaintEntity(id);
  if (!row) throw new HttpError(404, 'Complaint not found');
  if (user.role !== 'ADMIN' && Number(row.user_id) !== Number(user.id)) {
    throw new HttpError(403, 'You are not authorized to delete this complaint');
  }
  if (user.role !== 'ADMIN' && row.status !== 'OPEN') {
    throw new HttpError(403, 'Users may only delete complaints that are still OPEN');
  }
  await query('DELETE FROM complaints WHERE id = ?', [id]);
  return row.attachment_url;
}

async function adminStats() {
  const counts = await queryOne(`
    SELECT COUNT(*) AS total,
      SUM(CASE WHEN status = 'OPEN' THEN 1 ELSE 0 END) AS open,
      SUM(CASE WHEN status = 'IN_PROGRESS' THEN 1 ELSE 0 END) AS in_progress,
      SUM(CASE WHEN status = 'RESOLVED' THEN 1 ELSE 0 END) AS resolved,
      SUM(CASE WHEN status = 'CLOSED' THEN 1 ELSE 0 END) AS closed,
      SUM(CASE WHEN priority = 'HIGH' THEN 1 ELSE 0 END) AS high_priority
    FROM complaints
  `);
  const staffService = require('./staffService');
  return {
    total: Number(counts.total || 0),
    open: Number(counts.open || 0),
    inProgress: Number(counts.in_progress || 0),
    resolved: Number(counts.resolved || 0),
    closed: Number(counts.closed || 0),
    highPriority: Number(counts.high_priority || 0),
    activeStaff: await staffService.countStaff()
  };
}

async function listDepartments() {
  const rows = await query('SELECT id, name, code FROM departments ORDER BY name');
  return rows;
}

module.exports = {
  listComplaints,
  getComplaintForUser,
  getAttachmentForUser,
  createComplaint,
  updateStatus,
  updatePriority,
  updateComplaint,
  updateOwnContent,
  addComment,
  listAssignableStaff,
  assignStaff,
  deleteComplaint,
  adminStats,
  listDepartments,
  mapComplaint
};
