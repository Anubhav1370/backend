import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Card, Table, Badge, Button, Form, Spinner, Alert } from 'react-bootstrap';
import * as complaintService from '../services/complaintService';
import { STATUS_LABEL, statusVariant, priorityVariant, formatDate, STATUSES, PRIORITIES, CATEGORIES } from '../portal';

export default function UserDashboard() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [filters, setFilters] = useState({ status: '', priority: '', category: '', department_id: '' });
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (next = filters) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      Object.entries(next).forEach(([k, v]) => { if (v) params[k] = v; });
      const res = await complaintService.listComplaints(params);
      setComplaints(res.data.data.complaints || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load complaints');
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
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h3 className="fw-bold mb-0" style={{ color: '#0b3d91' }}>My complaints</h3>
        <Button as={Link} to="/complaints/new" style={{ background: '#0b3d91', border: 0 }}>Create Complaint</Button>
      </div>
      <Card className="border-0 shadow-sm mb-3">
        <Card.Body className="d-flex flex-wrap gap-2">
          <Form.Select style={{ maxWidth: 160 }} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </Form.Select>
          <Form.Select style={{ maxWidth: 150 }} value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
            <option value="">All priorities</option>
            {PRIORITIES.map((s) => <option key={s}>{s}</option>)}
          </Form.Select>
          <Form.Select style={{ maxWidth: 180 }} value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All categories</option>
            {CATEGORIES.map((s) => <option key={s}>{s}</option>)}
          </Form.Select>
          <Form.Select style={{ maxWidth: 220 }} value={filters.department_id} onChange={(e) => setFilters({ ...filters, department_id: e.target.value })}>
            <option value="">All departments</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Form.Select>
          <Button size="sm" onClick={() => load(filters)}>Apply filters</Button>
        </Card.Body>
      </Card>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card className="border-0 shadow-sm">
        <Card.Body>
          {loading ? (
            <div className="text-center py-4"><Spinner animation="border" /><div className="mt-2 text-muted">Loading complaints...</div></div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted mb-3">No complaints yet. Create your first complaint.</p>
              <Button as={Link} to="/complaints/new" style={{ background: '#0b3d91', border: 0 }}>Create Complaint</Button>
            </div>
          ) : (
            <>
            <div className="small text-muted mb-2">Click any complaint row to view its description and updates.</div>
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Complaint</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Updated</th>
                  <th />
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
                    onClick={() => navigate(`/complaints/${c.id}`)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') navigate(`/complaints/${c.id}`);
                    }}
                  >
                    <td>{c.complaintNumber}</td>
                    <td>{c.title}</td>
                    <td>{c.category}</td>
                    <td><Badge bg={priorityVariant(c.priority)}>{c.priority}</Badge></td>
                    <td><Badge bg={statusVariant(c.status)}>{STATUS_LABEL(c.status)}</Badge></td>
                    <td className="small">{formatDate(c.createdAt)}</td>
                    <td className="small">{formatDate(c.updatedAt)}</td>
                    <td><Button as={Link} size="sm" to={`/complaints/${c.id}`} onClick={(event) => event.stopPropagation()}>View details</Button></td>
                  </tr>
                ))}
              </tbody>
            </Table>
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
