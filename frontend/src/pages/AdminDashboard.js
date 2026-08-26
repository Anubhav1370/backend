import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Table, Badge, Button, Form, Spinner, Alert } from 'react-bootstrap';
import * as complaintService from '../services/complaintService';
import StaffDirectory from '../components/StaffDirectory';
import { STATUS_LABEL, statusVariant, priorityVariant, formatDate, STATUSES, PRIORITIES, CATEGORIES } from '../portal';

function Stat({ label, value, tone }) {
  return (
    <Col xs={6} md={4} lg={2} className="mb-3">
      <Card className="border-0 shadow-sm h-100">
        <Card.Body>
          <div className="small text-muted">{label}</div>
          <div className="fs-4 fw-bold" style={{ color: tone || '#0b3d91' }}>{value ?? '—'}</div>
        </Card.Body>
      </Card>
    </Col>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({ q: '', status: '', priority: '', category: '', department_id: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (next = filters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      Object.entries(next).forEach(([k, v]) => { if (v) params[k] = v; });
      const [s, list] = await Promise.all([
        complaintService.getAdminStats(),
        complaintService.listComplaints(params)
      ]);
      setStats(s.data.data);
      setComplaints(list.data.data.complaints || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    complaintService.getDepartments().then((r) => setDepartments(r.data.data.departments || [])).catch(() => {});
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Container className="py-4">
      <h3 className="fw-bold" style={{ color: '#0b3d91' }}>Admin dashboard</h3>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading && !stats ? (
        <div className="text-center py-4"><Spinner animation="border" /><div className="mt-2 text-muted">Loading dashboard...</div></div>
      ) : (
        <Row>
          <Stat label="Total Complaints" value={stats?.total} />
          <Stat label="Open" value={stats?.open} tone="#c47b00" />
          <Stat label="In Progress" value={stats?.inProgress} tone="#0d6efd" />
          <Stat label="Resolved" value={stats?.resolved} tone="#198754" />
          <Stat label="High Priority" value={stats?.highPriority} tone="#b02a37" />
          <Stat label="Active Staff" value={stats?.activeStaff} tone="#6f42c1" />
        </Row>
      )}
      <Card className="border-0 shadow-sm">
        <Card.Body>
          <div className="d-flex flex-wrap gap-2 mb-3">
            <Form.Control placeholder="Search number or title" style={{ maxWidth: 220 }} value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} />
            <Form.Select style={{ maxWidth: 150 }} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">Status</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </Form.Select>
            <Form.Select style={{ maxWidth: 140 }} value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
              <option value="">Priority</option>
              {PRIORITIES.map((s) => <option key={s}>{s}</option>)}
            </Form.Select>
            <Form.Select style={{ maxWidth: 170 }} value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
              <option value="">Category</option>
              {CATEGORIES.map((s) => <option key={s}>{s}</option>)}
            </Form.Select>
            <Form.Select style={{ maxWidth: 220 }} value={filters.department_id} onChange={(e) => setFilters({ ...filters, department_id: e.target.value })}>
              <option value="">Department</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Form.Select>
            <Button size="sm" onClick={() => load(filters)}>Apply</Button>
          </div>
          {loading ? (
            <div className="text-center py-3 text-muted">Loading complaints...</div>
          ) : complaints.length === 0 ? (
            <p className="text-muted mb-0">No complaints found.</p>
          ) : (
            <>
            <div className="small text-muted mb-2">Click any complaint row to open its description and complete details.</div>
            <Table responsive hover size="sm">
              <thead>
                <tr>
                  <th>Number</th>
                  <th>Title</th>
                  <th>User</th>
                  <th>Category</th>
                  <th>Department</th>
                  <th>Assigned Employee</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr
                    key={c.id}
                    className="complaint-row-clickable"
                    role="link"
                    tabIndex={0}
                    title="Open complaint details"
                    onClick={() => navigate(`/admin/complaints/${c.id}`)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') navigate(`/admin/complaints/${c.id}`);
                    }}
                  >
                    <td>{c.complaintNumber}</td>
                    <td>{c.title}</td>
                    <td>{c.userName}</td>
                    <td>{c.category}</td>
                    <td>{c.departmentName || '—'}</td>
                    <td>{c.assignedStaffName || (c.departmentName ? 'Awaiting head' : '—')}</td>
                    <td><Badge bg={priorityVariant(c.priority)}>{c.priority}</Badge></td>
                    <td><Badge bg={statusVariant(c.status)}>{STATUS_LABEL(c.status)}</Badge></td>
                    <td className="small">{formatDate(c.createdAt)}</td>
                    <td className="small">{formatDate(c.updatedAt)}</td>
                    <td><Button as={Link} size="sm" to={`/admin/complaints/${c.id}`} onClick={(event) => event.stopPropagation()}>Manage</Button></td>
                  </tr>
                ))}
              </tbody>
            </Table>
            </>
          )}
        </Card.Body>
      </Card>
      <StaffDirectory departments={departments} />
    </Container>
  );
}
