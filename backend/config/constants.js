const CATEGORIES = ['Technical', 'Billing', 'Account', 'Service', 'Academic', 'Infrastructure', 'Other'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const ROLES = { USER: 'USER', ADMIN: 'ADMIN', DEPARTMENT_HEAD: 'DEPARTMENT_HEAD', STAFF: 'STAFF' };

const DEPARTMENTS = [
  { name: 'Computer Science / IT', code: 'IT' },
  { name: 'Examination', code: 'EXAM' },
  { name: 'Accounts & Finance', code: 'ACCT' },
  { name: 'Administration', code: 'ADMIN' },
  { name: 'Infrastructure / Maintenance', code: 'INFRA' },
  { name: 'Library', code: 'LIB' },
  { name: 'Student Affairs', code: 'SA' }
];

const DEMO_PASSWORD = 'Demo@123';

module.exports = {
  CATEGORIES,
  PRIORITIES,
  STATUSES,
  ROLES,
  DEPARTMENTS,
  DEMO_PASSWORD
};
