import React, { useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { toast } from 'react-toastify';
import * as complaintService from '../services/complaintService';

const emptyForm = {
  name: '',
  email: '',
  designation: '',
  phone: '',
  department_id: '',
  password: 'Demo@123',
  is_department_head: false
};

export default function StaffDirectory({ departments }) {
  const [staff, setStaff] = useState([]);
  const [filters, setFilters] = useState({ q: '', department_id: '', active: '' });
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async (next = filters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      Object.entries(next).forEach(([key, value]) => { if (value !== '') params[key] = value; });
      const response = await complaintService.listStaff(params);
      setStaff(response.data.data.staff || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load department staff');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await complaintService.createStaff(form);
      setForm(emptyForm);
      setShowForm(false);
      toast.success('Staff member added successfully.');
      await load(filters);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add staff member');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (member) => {
    try {
      await complaintService.setStaffActive(member.id, !member.isActive);
      toast.success(`Staff member ${member.isActive ? 'deactivated' : 'activated'}.`);
      await load(filters);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update staff member');
    }
  };

  return (
    <Card className="border-0 shadow-sm mt-4">
      <Card.Body>
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-1">Department &amp; administrative staff</h5>
            <p className="text-muted small mb-0">Every new staff record receives a portal login. Department heads receive and assign their department queue.</p>
          </div>
          <Button onClick={() => setShowForm((value) => !value)}>{showForm ? 'Cancel' : 'Add staff member'}</Button>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        {showForm && (
          <Form onSubmit={submit} className="staff-form-panel mb-4">
            <Row className="g-3">
              <Col md={6} lg={3}>
                <Form.Label>Name</Form.Label>
                <Form.Control required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </Col>
              <Col md={6} lg={3}>
                <Form.Label>Email</Form.Label>
                <Form.Control required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
              </Col>
              <Col md={6} lg={3}>
                <Form.Label>Designation</Form.Label>
                <Form.Control required value={form.designation} onChange={(event) => setForm({ ...form, designation: event.target.value })} />
              </Col>
              <Col md={6} lg={3}>
                <Form.Label>Department</Form.Label>
                <Form.Select required value={form.department_id} onChange={(event) => setForm({ ...form, department_id: event.target.value })}>
                  <option value="">Select department</option>
                  {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
                </Form.Select>
              </Col>
              <Col md={6} lg={3}>
                <Form.Label>Phone (optional)</Form.Label>
                <Form.Control value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
              </Col>
              <Col md={6} lg={3}>
                <Form.Label>Temporary password</Form.Label>
                <Form.Control required minLength={6} type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
              </Col>
              <Col md={6} lg={3} className="d-flex align-items-end">
                <Form.Check type="switch" label="Department head" checked={form.is_department_head} onChange={(event) => setForm({ ...form, is_department_head: event.target.checked })} />
              </Col>
              <Col md={6} lg={3} className="d-flex align-items-end">
                <Button type="submit" disabled={saving}>{saving ? 'Adding staff...' : 'Save staff member'}</Button>
              </Col>
            </Row>
          </Form>
        )}

        <div className="d-flex flex-wrap gap-2 mb-3">
          <Form.Control placeholder="Search staff" style={{ maxWidth: 220 }} value={filters.q} onChange={(event) => setFilters({ ...filters, q: event.target.value })} />
          <Form.Select style={{ maxWidth: 240 }} value={filters.department_id} onChange={(event) => setFilters({ ...filters, department_id: event.target.value })}>
            <option value="">All departments</option>
            {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
          </Form.Select>
          <Form.Select style={{ maxWidth: 160 }} value={filters.active} onChange={(event) => setFilters({ ...filters, active: event.target.value })}>
            <option value="">All staff</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </Form.Select>
          <Button variant="outline-primary" onClick={() => load(filters)}>Apply</Button>
        </div>

        {loading ? (
          <div className="text-center py-4"><Spinner animation="border" size="sm" /><span className="ms-2 text-muted">Loading staff...</span></div>
        ) : staff.length === 0 ? (
          <p className="text-muted mb-0">No staff members found.</p>
        ) : (
          <Table responsive hover size="sm" className="align-middle">
            <thead><tr><th>Name</th><th>Role</th><th>Designation</th><th>Department</th><th>Email / login</th><th>Status</th><th /></tr></thead>
            <tbody>
              {staff.map((member) => (
                <tr key={member.id}>
                  <td className="fw-semibold">{member.name}</td>
                  <td><Badge bg={member.isDepartmentHead ? 'primary' : 'info'}>{member.isDepartmentHead ? 'HEAD' : 'STAFF'}</Badge></td>
                  <td>{member.designation}</td>
                  <td>{member.departmentName}</td>
                  <td><a href={`mailto:${member.email}`}>{member.email}</a></td>
                  <td><Badge bg={member.isActive ? 'success' : 'secondary'}>{member.isActive ? 'ACTIVE' : 'INACTIVE'}</Badge></td>
                  <td><Button size="sm" variant={member.isActive ? 'outline-danger' : 'outline-success'} onClick={() => toggleActive(member)}>{member.isActive ? 'Deactivate' : 'Activate'}</Button></td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card.Body>
    </Card>
  );
}
