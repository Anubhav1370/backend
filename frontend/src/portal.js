export const STATUS_LABEL = (s) => String(s || '').replace(/_/g, ' ');

export function statusVariant(status) {
  const s = String(status || '').toUpperCase();
  if (s === 'RESOLVED' || s === 'CLOSED') return 'success';
  if (s === 'IN_PROGRESS') return 'info';
  if (s === 'OPEN') return 'warning';
  return 'secondary';
}

export function priorityVariant(p) {
  const x = String(p || '').toUpperCase();
  if (x === 'HIGH') return 'danger';
  if (x === 'MEDIUM') return 'warning';
  return 'secondary';
}

export function roleName(role) {
  if (role === 'ADMIN') return 'Admin';
  if (role === 'USER') return 'User';
  if (role === 'DEPARTMENT_HEAD') return 'Department Head';
  if (role === 'STAFF') return 'Department Staff';
  return role || '';
}

export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value.includes('T') ? value : value.replace(' ', 'T') + 'Z');
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 19);
  return d.toLocaleString();
}

export const CATEGORIES = ['Technical', 'Billing', 'Account', 'Service', 'Academic', 'Infrastructure', 'Other'];
export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
export const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
