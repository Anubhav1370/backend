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

export function updateComplaint(id, body) {
  return API.put(`/complaints/${id}`, body);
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
