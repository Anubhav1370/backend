-- Meaningful queries against complaint_portal (see schema.sql).
USE complaint_portal;

-- 1. Find all OPEN complaints.
SELECT
  c.id,
  c.complaint_number,
  c.title,
  c.category,
  c.priority,
  c.status,
  u.name AS user_name,
  d.name AS department_name,
  c.created_at
FROM complaints c
JOIN users u ON u.id = c.user_id
LEFT JOIN departments d ON d.id = c.department_id
WHERE c.status = 'OPEN'
ORDER BY c.created_at DESC;

-- 2. Find all HIGH priority complaints.
SELECT
  c.complaint_number,
  c.title,
  c.status,
  c.priority,
  c.category,
  u.email AS submitted_by,
  c.created_at
FROM complaints c
JOIN users u ON u.id = c.user_id
WHERE c.priority = 'HIGH'
ORDER BY c.updated_at DESC;

-- 3. Count complaints by category.
SELECT
  category,
  COUNT(*) AS total_complaints
FROM complaints
GROUP BY category
ORDER BY total_complaints DESC, category ASC;

-- 4. Count complaints by status.
SELECT
  status,
  COUNT(*) AS total_complaints
FROM complaints
GROUP BY status
ORDER BY FIELD(status, 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');

-- 5. Find users who have raised the highest number of complaints.
SELECT
  u.id,
  u.name,
  u.email,
  COUNT(c.id) AS complaint_count
FROM users u
JOIN complaints c ON c.user_id = u.id
WHERE u.role = 'USER'
GROUP BY u.id, u.name, u.email
ORDER BY complaint_count DESC, u.name ASC
LIMIT 10;
