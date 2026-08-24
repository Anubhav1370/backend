const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

const bcrypt = require('bcryptjs');
const { initDb, query, queryOne, isMysql } = require('../config/db');
const { DEPARTMENTS, DEMO_PASSWORD } = require('../config/constants');

const resetRequested = process.argv.includes('--reset');

function sqlDate(daysAgo, hours = 9) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, 30, 0, 0);
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

async function resetDemoData() {
  await query('DELETE FROM complaint_comments');
  await query('DELETE FROM complaints');
  await query('DELETE FROM staff_members');
  await query('DELETE FROM users');
  await query('DELETE FROM departments');
  if (isMysql()) {
    for (const table of ['complaint_comments', 'complaints', 'staff_members', 'users', 'departments']) {
      await query(`ALTER TABLE ${table} AUTO_INCREMENT = 1`);
    }
  } else {
    await query("DELETE FROM sqlite_sequence WHERE name IN ('complaint_comments','complaints','staff_members','users','departments')");
  }
}

async function seed() {
  await initDb();
  const existing = await queryOne('SELECT COUNT(*) AS n FROM users');
  if (Number(existing.n) > 0 && !resetRequested) {
    console.log('Database already contains accounts. Use npm run seed:demo to replace local data with the full demo dataset.');
    return;
  }
  if (resetRequested) await resetDemoData();

  for (const department of DEPARTMENTS) {
    await query('INSERT INTO departments (name, code) VALUES (?, ?)', [department.name, department.code]);
  }
  const departments = await query('SELECT * FROM departments ORDER BY id');
  const byCode = Object.fromEntries(departments.map((department) => [department.code, department]));
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const accounts = [
    ['Portal Administrator', 'admin@egrievance.test', 'ADMIN', 'ADMIN'],
    ['Aarav Patel', 'user1@egrievance.test', 'USER', 'IT'],
    ['Isha Sharma', 'user2@egrievance.test', 'USER', 'ACCT'],
    ['Rohan Kumar', 'user3@egrievance.test', 'USER', 'SA'],
    ['Meera Nair', 'user4@egrievance.test', 'USER', 'EXAM'],
    ['Kabir Singh', 'user5@egrievance.test', 'USER', 'INFRA'],
    ['Ananya Gupta', 'user6@egrievance.test', 'USER', 'LIB'],
    ['Vivaan Joshi', 'user7@egrievance.test', 'USER', 'IT'],
    ['Diya Verma', 'user8@egrievance.test', 'USER', 'SA'],
    ['Arjun Rao', 'user9@egrievance.test', 'USER', 'ACCT'],
    ['Sara Khan', 'user10@egrievance.test', 'USER', 'EXAM']
  ];
  for (const [name, email, role, departmentCode] of accounts) {
    await query(
      'INSERT INTO users (name, email, password, role, department_id) VALUES (?, ?, ?, ?, ?)',
      [name, email, passwordHash, role, byCode[departmentCode].id]
    );
  }

  const staffByDepartment = {
    IT: [
      ['Nikhil Menon', 'IT Support Manager'], ['Pooja Desai', 'Systems Administrator'],
      ['Rahul Bansal', 'Network Engineer'], ['Tanvi Kulkarni', 'Service Desk Analyst']
    ],
    EXAM: [
      ['Dr. Neha Kapoor', 'Controller of Examinations'], ['Sanjay Mishra', 'Senior Examination Officer'],
      ['Ritu Agarwal', 'Results Coordinator'], ['Manish Tiwari', 'Records Assistant']
    ],
    ACCT: [
      ['Kavita Shah', 'Finance Manager'], ['Gaurav Sethi', 'Accounts Officer'],
      ['Priya Iyer', 'Fee & Scholarship Coordinator'], ['Deepak Jain', 'Billing Assistant']
    ],
    ADMIN: [
      ['Vikram Malhotra', 'Administrative Officer'], ['Shreya Bose', 'Deputy Registrar'],
      ['Harish Nanda', 'Document Services Executive'], ['Naina Arora', 'Front Office Coordinator']
    ],
    INFRA: [
      ['Ashok Yadav', 'Facilities Manager'], ['Farah Ali', 'Maintenance Engineer'],
      ['Suresh Patil', 'Electrical Supervisor'], ['Geeta Rawat', 'Campus Operations Coordinator']
    ],
    LIB: [
      ['Dr. Alka Sinha', 'Chief Librarian'], ['Mohit Saxena', 'Digital Resources Officer'],
      ['Lakshmi Pillai', 'Circulation Supervisor'], ['Karan Walia', 'Library Assistant']
    ],
    SA: [
      ['Rashmi Mehta', 'Dean of Student Affairs'], ['Imran Sheikh', 'Student Welfare Officer'],
      ['Sonal Chawla', 'Hostel Services Coordinator'], ['Aditya Roy', 'Student Support Executive']
    ]
  };
  let staffIndex = 1;
  const staffIdsByDepartment = {};
  for (const [departmentCode, staffMembers] of Object.entries(staffByDepartment)) {
    staffIdsByDepartment[departmentCode] = [];
    for (let position = 0; position < staffMembers.length; position += 1) {
      const [name, designation] = staffMembers[position];
      const email = `staff${staffIndex}@egrievance.test`;
      const role = position === 0 ? 'DEPARTMENT_HEAD' : 'STAFF';
      const account = await query(
        'INSERT INTO users (name, email, password, role, department_id) VALUES (?, ?, ?, ?, ?)',
        [name, email, passwordHash, role, byCode[departmentCode].id]
      );
      const staffRecord = await query(
        `INSERT INTO staff_members
          (department_id, user_id, name, email, designation, phone, is_active, is_department_head)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          byCode[departmentCode].id,
          account.insertId,
          name,
          email,
          designation,
          `+91 98765 ${String(40000 + staffIndex).slice(-5)}`,
          staffIndex === 28 ? 0 : 1,
          position === 0 ? 1 : 0
        ]
      );
      staffIdsByDepartment[departmentCode].push(staffRecord.insertId);
      staffIndex += 1;
    }
  }

  const users = {};
  for (let index = 1; index <= 10; index += 1) {
    const email = `user${index}@egrievance.test`;
    users[email] = await queryOne('SELECT id FROM users WHERE email = ?', [email]);
  }
  const admin = await queryOne("SELECT id FROM users WHERE email = 'admin@egrievance.test'");
  const year = new Date().getFullYear();
  const complaints = [
    ['user1@egrievance.test', 'IT', 'Unable to login to student portal', 'Password reset emails are not arriving and login still reports invalid credentials.', 'Account', 'HIGH', 'OPEN', 1],
    ['user2@egrievance.test', 'ACCT', 'Excess hostel mess fee deducted', 'The July mess bill includes 18 extra days. Please verify attendance and correct the ledger.', 'Billing', 'MEDIUM', 'IN_PROGRESS', 4],
    ['user3@egrievance.test', 'INFRA', 'Wi-Fi down in Hostel A', 'Hostel A Wi-Fi has been unavailable for two nights and online lectures are affected.', 'Technical', 'HIGH', 'IN_PROGRESS', 2],
    ['user4@egrievance.test', 'EXAM', 'Mid-term marks discrepancy', 'CS-301 marks appear to be swapped with another student. Please verify the answer booklet.', 'Academic', 'HIGH', 'OPEN', 3],
    ['user5@egrievance.test', 'INFRA', 'Projector not working in A-204', 'The classroom projector has been non-functional for fifteen days.', 'Infrastructure', 'MEDIUM', 'RESOLVED', 12],
    ['user6@egrievance.test', 'LIB', 'Library catalogue search returns no results', 'The online catalogue search has returned an empty result for every query since Saturday.', 'Service', 'LOW', 'RESOLVED', 8],
    ['user7@egrievance.test', null, 'Laptop cannot connect to campus VPN', 'The VPN client rejects my university account from both hostel and mobile networks.', 'Technical', 'MEDIUM', 'OPEN', 0],
    ['user8@egrievance.test', 'SA', 'Duplicate ID card request delayed', 'My duplicate ID card request has been pending for three weeks and access is blocked.', 'Service', 'MEDIUM', 'IN_PROGRESS', 6],
    ['user9@egrievance.test', 'ACCT', 'Scholarship amount not credited', 'The merit scholarship is approved but has not appeared in my bank account.', 'Billing', 'HIGH', 'OPEN', 5],
    ['user10@egrievance.test', 'EXAM', 'Exam form payment failed', 'The amount was deducted but the exam form still shows payment pending.', 'Billing', 'HIGH', 'RESOLVED', 10],
    ['user1@egrievance.test', 'ADMIN', 'Bonafide certificate is still pending', 'The online certificate request has not moved after nine working days.', 'Service', 'LOW', 'CLOSED', 20],
    ['user2@egrievance.test', null, 'Incorrect mobile number on profile', 'I need help updating the mobile number because the profile field is locked.', 'Account', 'LOW', 'OPEN', 0],
    ['user3@egrievance.test', 'SA', 'Hostel common-room noise after quiet hours', 'Repeated noise after 10 PM is affecting students preparing for examinations.', 'Other', 'MEDIUM', 'CLOSED', 16],
    ['user4@egrievance.test', null, 'Need accessible seating for seminar', 'I require wheelchair-accessible seating for the placement seminar next week.', 'Other', 'MEDIUM', 'IN_PROGRESS', 7],
    ['user5@egrievance.test', 'INFRA', 'Water leakage near laboratory entrance', 'Water is leaking near the electrical panel outside Lab B and creates a safety risk.', 'Infrastructure', 'HIGH', 'RESOLVED', 9]
  ];

  for (let index = 0; index < complaints.length; index += 1) {
    const [email, departmentCode, title, description, category, priority, status, daysAgo] = complaints[index];
    const complaintNumber = `GRV-${year}-${String(index + 1).padStart(5, '0')}`;
    const createdAt = sqlDate(daysAgo, 9 + (index % 5));
    const updatedAt = sqlDate(Math.max(0, daysAgo - 2), 14);
    const departmentStaff = departmentCode ? staffIdsByDepartment[departmentCode] : null;
    const assignedStaffId = departmentStaff && status !== 'OPEN'
      ? departmentStaff[1 + (index % Math.max(1, departmentStaff.length - 1))]
      : null;
    await query(
      `INSERT INTO complaints
        (complaint_number, user_id, department_id, assigned_staff_id, title, description, category, priority, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        complaintNumber,
        users[email].id,
        departmentCode ? byCode[departmentCode].id : null,
        assignedStaffId,
        title,
        description,
        category,
        priority,
        status,
        createdAt,
        updatedAt
      ]
    );
  }

  const updates = [
    [2, 'The accounts team is reconciling hostel attendance with the July ledger.', 3],
    [3, 'A network engineer has been assigned to inspect the Hostel A access switches.', 1],
    [5, 'The projector lamp and HDMI module were replaced; faculty confirmed normal operation.', 10],
    [6, 'The catalogue index was rebuilt and search results are now available.', 6],
    [8, 'The card reprint was approved and sent to the printing vendor.', 4],
    [10, 'The payment gateway reference was matched and the exam form is now active.', 8],
    [11, 'The certificate was issued and delivered to the registered email address.', 18],
    [13, 'Hostel wardens completed a quiet-hours awareness meeting.', 14],
    [14, 'Student Affairs is coordinating an accessible front-row seating arrangement.', 5],
    [15, 'The leak was isolated, the panel area was dried, and the damaged pipe was replaced.', 7]
  ];
  for (const [complaintSequence, comment, daysAgo] of updates) {
    const complaintNumber = `GRV-${year}-${String(complaintSequence).padStart(5, '0')}`;
    const complaint = await queryOne('SELECT id FROM complaints WHERE complaint_number = ?', [complaintNumber]);
    await query(
      'INSERT INTO complaint_comments (complaint_id, user_id, comment, created_at) VALUES (?, ?, ?, ?)',
      [complaint.id, admin.id, comment, sqlDate(daysAgo, 15)]
    );
  }

  console.log('Full demo seed complete.');
  console.log('Accounts: 1 ADMIN + 10 USERS + 7 DEPARTMENT_HEAD + 21 STAFF');
  console.log('Department staff: 28 across 7 departments');
  console.log('Complaints: 15 with mixed assignment, priority, category, and status');
  console.log(`Demo password for all login accounts: ${DEMO_PASSWORD}`);
  console.log('ADMIN: admin@egrievance.test');
  console.log('USERS: user1@egrievance.test through user10@egrievance.test');
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
