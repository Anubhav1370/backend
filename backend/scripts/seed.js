const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const bcrypt = require('bcryptjs');
const { initDb, query, queryOne } = require('../config/db');
const { DEPARTMENTS, DEMO_PASSWORD } = require('../config/constants');

async function seed() {
  await initDb();
  const existing = await queryOne('SELECT COUNT(*) AS n FROM users');
  if (Number(existing.n) > 0) {
    console.log('Database already has users. Skipping seed (delete backend/data/portal.sqlite or truncate MySQL tables to reseed).');
    return;
  }

  for (const d of DEPARTMENTS) {
    await query('INSERT INTO departments (name, code) VALUES (?, ?)', [d.name, d.code]);
  }
  const depts = await query('SELECT * FROM departments ORDER BY id');
  const byCode = Object.fromEntries(depts.map((d) => [d.code, d]));
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await query(
    'INSERT INTO users (name, email, password, role, department_id) VALUES (?, ?, ?, ?, ?)',
    ['Portal Administrator', 'admin@egrievance.test', hash, 'ADMIN', byCode.ADMIN.id]
  );
  await query(
    'INSERT INTO users (name, email, password, role, department_id) VALUES (?, ?, ?, ?, ?)',
    ['Aarav Patel', 'user1@egrievance.test', hash, 'USER', byCode.IT.id]
  );
  await query(
    'INSERT INTO users (name, email, password, role, department_id) VALUES (?, ?, ?, ?, ?)',
    ['Isha Sharma', 'user2@egrievance.test', hash, 'USER', byCode.ACCT.id]
  );
  await query(
    'INSERT INTO users (name, email, password, role, department_id) VALUES (?, ?, ?, ?, ?)',
    ['Rohan Kumar', 'user3@egrievance.test', hash, 'USER', byCode.SA.id]
  );

  const admin = await queryOne("SELECT * FROM users WHERE email = 'admin@egrievance.test'");
  const u1 = await queryOne("SELECT * FROM users WHERE email = 'user1@egrievance.test'");
  const u2 = await queryOne("SELECT * FROM users WHERE email = 'user2@egrievance.test'");
  const u3 = await queryOne("SELECT * FROM users WHERE email = 'user3@egrievance.test'");

  const samples = [
    [u1, byCode.IT, 'Unable to login to student portal', 'Password reset emails are not arriving and login returns an invalid-credentials error even with a correct password.', 'Technical', 'HIGH', 'OPEN'],
    [u1, byCode.ACCT, 'Excess hostel mess fee deducted', 'July mess bill shows 18 extra days. Request correction of the ledger and refund.', 'Billing', 'MEDIUM', 'IN_PROGRESS'],
    [u1, byCode.IT, 'Wi-Fi down in Hostel A', 'Hostel A Wi-Fi has been unavailable for two nights. Students cannot attend online lectures.', 'Infrastructure', 'HIGH', 'IN_PROGRESS'],
    [u2, byCode.ACCT, 'Scholarship disbursement delayed', 'Merit scholarship for semester 5 has not been credited after the announced date.', 'Billing', 'HIGH', 'OPEN'],
    [u2, byCode.EXAM, 'Discrepancy in mid-term marks', 'CS-301 mid-term marks appear swapped with another student. Please verify the answer booklet.', 'Academic', 'MEDIUM', 'IN_PROGRESS'],
    [u2, byCode.LIB, 'Library OPAC search empty', 'The online catalogue has returned no results since last weekend.', 'Service', 'LOW', 'RESOLVED'],
    [u3, byCode.ADMIN, 'ID card reprint pending', 'Duplicate ID card request submitted three weeks ago. Hostel and library access is blocked.', 'Service', 'MEDIUM', 'OPEN'],
    [u3, byCode.INFRA, 'Classroom projector not repaired', 'Room A-204 projector has been non-functional for 15 days.', 'Infrastructure', 'HIGH', 'CLOSED'],
    [u3, byCode.SA, 'Hostel common-room disturbance', 'Noise after 10 PM is affecting first-year students in Hostel B.', 'Service', 'MEDIUM', 'RESOLVED'],
    [u1, byCode.IT, 'Account locked after password attempts', 'The portal locked the account after three failed attempts and there is no unlock option.', 'Account', 'HIGH', 'OPEN'],
    [u2, byCode.ADMIN, 'Bonafide certificate delay', 'Bonafide certificate requested two weeks ago is still showing pending.', 'Service', 'LOW', 'IN_PROGRESS'],
    [u3, byCode.EXAM, 'Exam form payment failed but amount deducted', 'Payment gateway failed after debit. Exam form is still unpaid in the portal.', 'Billing', 'HIGH', 'OPEN']
  ];

  let i = 1;
  for (const [user, dept, title, description, category, priority, status] of samples) {
    const number = `GRV-2026-${String(i).padStart(5, '0')}`;
    await query(
      `INSERT INTO complaints (complaint_number, user_id, department_id, title, description, category, priority, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [number, user.id, dept.id, title, description, category, priority, status]
    );
    i += 1;
  }

  const c1 = await queryOne("SELECT id FROM complaints WHERE complaint_number = 'GRV-2026-00002'");
  const c2 = await queryOne("SELECT id FROM complaints WHERE complaint_number = 'GRV-2026-00006'");
  const c3 = await queryOne("SELECT id FROM complaints WHERE complaint_number = 'GRV-2026-00008'");
  await query('INSERT INTO complaint_comments (complaint_id, user_id, comment) VALUES (?, ?, ?)', [
    c1.id, admin.id, 'Your complaint has been reviewed and forwarded to the accounts team.'
  ]);
  await query('INSERT INTO complaint_comments (complaint_id, user_id, comment) VALUES (?, ?, ?)', [
    c1.id, admin.id, 'Ledger verification is in progress. Expected update within 2 working days.'
  ]);
  await query('INSERT INTO complaint_comments (complaint_id, user_id, comment) VALUES (?, ?, ?)', [
    c2.id, admin.id, 'Catalogue index was rebuilt. Please confirm search is working.'
  ]);
  await query('INSERT INTO complaint_comments (complaint_id, user_id, comment) VALUES (?, ?, ?)', [
    c3.id, admin.id, 'Spare lamp installed. Ticket closed after faculty confirmation.'
  ]);

  console.log('Seed complete.');
  console.log('Demo password for ALL accounts: Demo@123');
  console.log('ADMIN:  admin@egrievance.test');
  console.log('USER:   user1@egrievance.test');
  console.log('USER:   user2@egrievance.test');
  console.log('USER:   user3@egrievance.test');
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
