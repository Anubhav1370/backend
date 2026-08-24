import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Badge, Card, Container, Form, Spinner, Table } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import * as complaintService from '../services/complaintService';
import { STATUS_LABEL, statusVariant, priorityVariant, formatDate, STATUSES } from '../portal';

export default function DepartmentDashboard() {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (selectedStatus = status) => {
    setLoading(true);
    setError('');
    try {
      const response = await complaintService.listComplaints(selectedStatus ? { status: selectedStatus } : {});
      setComplaints(response.data.data.complaints || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load department workflow');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(''); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const isHead = role === 'DEPARTMENT_HEAD';

  return (
    <Container className="py-4">
      <div className="mb-3">
        <div className="small text-uppercase text-muted fw-semibold">{user?.department_name || 'Department workflow'}</div>
        <h3 className="fw-bold mb-1" style={{ color: '#0b3d91' }}>{isHead ? 'Department complaint queue' : 'My assigned complaints'}</h3>
        <p className="text-muted mb-0">{isHead ? 'Open a complaint to assign an employee and monitor resolution.' : 'Open an assignment to post updates and change its work status.'}</p>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      <Card className="border-0 shadow-sm">
        <Card.Body>
          <Form.Select className="mb-3" style={{ maxWidth: 220 }} value={status} onChange={(event) => { setStatus(event.target.value); load(event.target.value); }}>
            <option value="">All statuses</option>
            {STATUSES.map((item) => <option key={item}>{item}</option>)}
          </Form.Select>
          {loading ? <div className="text-center py-5"><Spinner animation="border" /></div> : complaints.length === 0 ? (
            <Alert variant="light" className="mb-0">No complaints are currently in this queue.</Alert>
          ) : (
            <Table responsive hover className="align-middle">
              <thead><tr><th>Complaint</th><th>Title</th><th>Priority</th><th>Status</th><th>Assigned employee</th><th>Updated</th></tr></thead>
              <tbody>{complaints.map((complaint) => (
                <tr key={complaint.id} className="complaint-row-clickable" role="link" tabIndex={0}
                  onClick={() => navigate(`/complaints/${complaint.id}`)}
                  onKeyDown={(event) => { if (event.key === 'Enter') navigate(`/complaints/${complaint.id}`); }}>
                  <td className="fw-semibold">{complaint.complaintNumber}</td>
                  <td>{complaint.title}</td>
                  <td><Badge bg={priorityVariant(complaint.priority)}>{complaint.priority}</Badge></td>
                  <td><Badge bg={statusVariant(complaint.status)}>{STATUS_LABEL(complaint.status)}</Badge></td>
                  <td>{complaint.assignedStaffName || (isHead ? 'Awaiting assignment' : '—')}</td>
                  <td className="small">{formatDate(complaint.updatedAt)}</td>
                </tr>
              ))}</tbody>
            </Table>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
