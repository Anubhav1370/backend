import API from './api';

export function listComplaints(params) {
  return API.get('/complaints', { params });
}

export function getComplaint(id) {
  return API.get(`/complaints/${id}`);
}

export function downloadAttachment(id) {
  return API.get(`/complaints/${id}/attachment`, { responseType: 'blob' });
}

export function createComplaint(formData) {
  return API.post('/complaints', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
}

export function updateStatus(id, status) {
  return API.put(`/complaints/${id}/status`, { status });
}

export function updatePriority(id, priority) {
  return API.put(`/complaints/${id}/priority`, { priority });
}

export function addComment(id, comment) {
  return API.post(`/complaints/${id}/comments`, { comment });
}

export function getAssignableStaff(id) {
  return API.get(`/complaints/${id}/assignees`);
}

export function assignStaff(id, staffId) {
  return API.put(`/complaints/${id}/assignee`, { staff_id: staffId });
}

export function updateComplaint(id, body) {
  return API.put(`/complaints/${id}`, body);
}

export function updateOwnContent(id, body) {
  return API.patch(`/complaints/${id}/content`, body);
}

export function getDepartments() {
  return API.get('/departments');
}

export function getMeta() {
  return API.get('/complaints/meta');
}

export function getAdminStats() {
  return API.get('/admin/stats');
}

export function listStaff(params) {
  return API.get('/admin/staff', { params });
}

export function createStaff(body) {
  return API.post('/admin/staff', body);
}

export function setStaffActive(id, active) {
  return API.patch(`/admin/staff/${id}`, { active });
}
