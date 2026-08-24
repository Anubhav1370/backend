const path = require('path');
const mysql = require('mysql2/promise');

let mode = null;
let mysqlPool = null;
let sqlite = null;

function sqliteSchema() {
  return `
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      code TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'USER' CHECK(role IN ('USER','ADMIN','DEPARTMENT_HEAD','STAFF')),
      department_id INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (department_id) REFERENCES departments(id)
    );
    CREATE TABLE IF NOT EXISTS staff_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      department_id INTEGER NOT NULL,
      user_id INTEGER UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      designation TEXT NOT NULL,
      phone TEXT,
      is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0, 1)),
      is_department_head INTEGER NOT NULL DEFAULT 0 CHECK(is_department_head IN (0, 1)),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (department_id) REFERENCES departments(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_staff_department_id ON staff_members(department_id);
    CREATE INDEX IF NOT EXISTS idx_staff_is_active ON staff_members(is_active);
    CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_number TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL,
      department_id INTEGER,
      assigned_staff_id INTEGER,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'MEDIUM',
      status TEXT NOT NULL DEFAULT 'OPEN',
      attachment_url TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (department_id) REFERENCES departments(id),
      FOREIGN KEY (assigned_staff_id) REFERENCES staff_members(id)
    );
    CREATE INDEX IF NOT EXISTS idx_complaints_user_id ON complaints(user_id);
    CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status);
    CREATE INDEX IF NOT EXISTS idx_complaints_priority ON complaints(priority);
    CREATE INDEX IF NOT EXISTS idx_complaints_category ON complaints(category);
    CREATE INDEX IF NOT EXISTS idx_complaints_department_id ON complaints(department_id);
    CREATE TABLE IF NOT EXISTS complaint_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      complaint_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE INDEX IF NOT EXISTS idx_comments_complaint_id ON complaint_comments(complaint_id);
  `;
}

function ensureSqliteWorkflowSchema() {
  const userSql = sqlite.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='users'").get()?.sql || '';
  if (!userSql.includes('DEPARTMENT_HEAD')) {
    sqlite.exec(`
      PRAGMA foreign_keys = OFF;
      BEGIN;
      CREATE TABLE users_workflow (
        id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'USER' CHECK(role IN ('USER','ADMIN','DEPARTMENT_HEAD','STAFF')),
        department_id INTEGER, created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')), FOREIGN KEY (department_id) REFERENCES departments(id)
      );
      INSERT INTO users_workflow SELECT id,name,email,password,role,department_id,created_at,updated_at FROM users;
      DROP TABLE users;
      ALTER TABLE users_workflow RENAME TO users;
      CREATE INDEX IF NOT EXISTS idx_users_department_id ON users(department_id);
      CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
      COMMIT;
      PRAGMA foreign_keys = ON;
    `);
  }
  const staffColumns = sqlite.prepare('PRAGMA table_info(staff_members)').all().map((column) => column.name);
  if (!staffColumns.includes('user_id')) sqlite.exec('ALTER TABLE staff_members ADD COLUMN user_id INTEGER REFERENCES users(id)');
  if (!staffColumns.includes('is_department_head')) sqlite.exec('ALTER TABLE staff_members ADD COLUMN is_department_head INTEGER NOT NULL DEFAULT 0 CHECK(is_department_head IN (0, 1))');
  sqlite.exec('CREATE UNIQUE INDEX IF NOT EXISTS uq_staff_user_id ON staff_members(user_id)');
  const complaintColumns = sqlite.prepare('PRAGMA table_info(complaints)').all().map((column) => column.name);
  if (!complaintColumns.includes('assigned_staff_id')) sqlite.exec('ALTER TABLE complaints ADD COLUMN assigned_staff_id INTEGER REFERENCES staff_members(id)');
  sqlite.exec('CREATE INDEX IF NOT EXISTS idx_complaints_assigned_staff_id ON complaints(assigned_staff_id)');
}

async function tryMysql() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'complaint_portal',
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,
    multipleStatements: true
  });
  await pool.query('SELECT 1');
  return pool;
}

async function initDb() {
  const preferMysql = (process.env.DB_CLIENT || 'mysql').toLowerCase() !== 'sqlite';
  if (preferMysql) {
    try {
      mysqlPool = await tryMysql();
      mode = 'mysql';
      console.log('Database: MySQL', process.env.DB_NAME || 'complaint_portal');
      return mode;
    } catch (err) {
      console.warn('MySQL unavailable (' + err.message + '). Falling back to SQLite for local demo.');
    }
  }

  const { DatabaseSync } = require('node:sqlite');
  const dataDir = path.join(__dirname, '..', 'data');
  require('fs').mkdirSync(dataDir, { recursive: true });
  sqlite = new DatabaseSync(path.join(dataDir, 'portal.sqlite'));
  sqlite.exec('PRAGMA foreign_keys = ON');
  sqlite.exec(sqliteSchema());
  ensureSqliteWorkflowSchema();
  mode = 'sqlite';
  console.log('Database: SQLite backend/data/portal.sqlite');
  return mode;
}

function isMysql() {
  return mode === 'mysql';
}

async function query(sql, params = []) {
  if (mode === 'mysql') {
    const [rows] = await mysqlPool.execute(sql, params);
    return rows;
  }
  const stmt = sqlite.prepare(sql);
  const trimmed = sql.trim().toLowerCase();
  if (trimmed.startsWith('select') || trimmed.startsWith('pragma')) {
    return stmt.all(...params);
  }
  const info = stmt.run(...params);
  return {
    insertId: Number(info.lastInsertRowid),
    affectedRows: Number(info.changes)
  };
}

async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  if (Array.isArray(rows)) return rows[0] || null;
  return null;
}

function nowSql() {
  return mode === 'mysql' ? 'NOW()' : "datetime('now')";
}

async function closeDb() {
  if (mysqlPool) await mysqlPool.end();
  if (sqlite) sqlite.close();
  mysqlPool = null;
  sqlite = null;
  mode = null;
}

module.exports = { initDb, query, queryOne, isMysql, nowSql, closeDb };
