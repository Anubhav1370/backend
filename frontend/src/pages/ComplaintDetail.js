import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Card, Badge, Form, Button, Alert, Spinner, Row, Col } from 'react-bootstrap';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import * as complaintService from '../services/complaintService';
import { STATUS_LABEL, statusVariant, priorityVariant, formatDate, STATUSES, PRIORITIES } from '../portal';

export default function ComplaintDetail() {
  const { id } = useParams();
  const { role } = useAuth();
  const isAdmin = role === 'ADMIN';
  const isHead = role === 'DEPARTMENT_HEAD';
  const isStaff = role === 'STAFF';
  const isUser = role === 'USER';
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [comment, setComment] = useState('');
  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState('');
  const [assignees, setAssignees] = useState([]);
  const [assigneeId, setAssigneeId] = useState('');
  const [editingContent, setEditingContent] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await complaintService.getComplaint(id);
      const c = res.data.data.complaint;
      setComplaint(c);
      setStatus(c.status);
      setPriority(c.priority);
      setDepartmentId(c.departmentId || '');
      setAssigneeId(c.assignedStaffId || '');
      setEditTitle(c.title);
      setEditDescription(c.description);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load complaint');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (isAdmin) {
      complaintService.getDepartments().then((r) => setDepartments(r.data.data.departments || [])).catch(() => {});
    }
  }, [isAdmin]);
  useEffect(() => {
    if (isHead) {
      complaintService.getAssignableStaff(id)
        .then((response) => setAssignees(response.data.data.staff || []))
        .catch(() => setAssignees([]));
    }
  }, [id, isHead]);

  const saveStatus = async () => {
    setBusy(true);
    try {
      await complaintService.updateStatus(id, status);
      toast.success('Complaint status updated successfully.');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed');
    } finally {
      setBusy(false);
    }
  };

  const savePriority = async () => {
    setBusy(true);
    try {
      await complaintService.updatePriority(id, priority);
      toast.success('Complaint priority updated successfully.');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Priority update failed');
    } finally {
      setBusy(false);
    }
  };

  const saveDepartment = async () => {
    setBusy(true);
    try {
      await complaintService.updateComplaint(id, { department_id: departmentId || null });
      const selectedDepartment = departments.find((item) => String(item.id) === String(departmentId));
      toast.success(selectedDepartment
        ? `Complaint routed to the ${selectedDepartment.name} department queue.`
        : 'Complaint returned to the unassigned admin queue.');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Department update failed');
    } finally {
      setBusy(false);
    }
  };

  const saveComment = async () => {
    setBusy(true);
    try {
      await complaintService.addComment(id, comment);
      setComment('');
      toast.success('Comment added successfully.');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Comment failed');
    } finally {
      setBusy(false);
    }
  };

  const saveAssignee = async () => {
    setBusy(true);
    try {
      await complaintService.assignStaff(id, assigneeId);
      toast.success('Complaint assigned to department employee.');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Employee assignment failed');
    } finally {
      setBusy(false);
    }
  };

  const saveOwnContent = async () => {
    setBusy(true);
    try {
      await complaintService.updateOwnContent(id, {
        title: editTitle,
        description: editDescription
      });
      setEditingContent(false);
      toast.success('Complaint title and description updated successfully.');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Complaint update failed');
    } finally {
      setBusy(false);
    }
  };

  const startEditingContent = () => {
    setEditTitle(complaint.title);
    setEditDescription(complaint.description);
    setEditingContent(true);
  };

  const cancelEditingContent = () => {
    setEditTitle(complaint.title);
    setEditDescription(complaint.description);
    setEditingContent(false);
  };

  const openAttachment = async () => {
    try {
      if (/^https?:\/\//i.test(complaint.attachmentUrl)) {
        window.open(complaint.attachmentUrl, '_blank', 'noopener,noreferrer');
        return;
      }
      const response = await complaintService.downloadAttachment(id);
      const url = URL.createObjectURL(response.data);
      window.open(url, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to open attachment');
    }
  };

  if (loading) {
    return <div className="text-center py-5"><Spinner animation="border" /><div className="mt-2 text-muted">Loading complaint...</div></div>;
  }
  if (error) {
    return <Container className="py-4"><Alert variant="danger">{error}</Alert><Link to="/dashboard">Back</Link></Container>;
  }

  const canEditOwnContent = isUser && ['OPEN', 'IN_PROGRESS'].includes(complaint.status);

  return (
    <Container className="py-4" style={{ maxWidth: 900 }}>
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div>
          <div className="text-muted small">{complaint.complaintNumber}</div>
          <h3 className="fw-bold" style={{ color: '#0b3d91' }}>{complaint.title}</h3>
        </div>
        <div className="d-flex gap-2">
          <Badge bg={priorityVariant(complaint.priority)}>{complaint.priority}</Badge>
          <Badge bg={statusVariant(complaint.status)}>{STATUS_LABEL(complaint.status)}</Badge>
        </div>
      </div>

      <Card className="border-0 shadow-sm mb-3">
        <Card.Body>
          <Row className="mb-2">
            <Col md={6}><strong>Category:</strong> {complaint.category}</Col>
            <Col md={6}><strong>Department:</strong> {complaint.departmentName || '—'}</Col>
            <Col md={6}><strong>Created:</strong> {formatDate(complaint.createdAt)}</Col>
            <Col md={6}><strong>Updated:</strong> {formatDate(complaint.updatedAt)}</Col>
            {complaint.userName && <Col md={6}><strong>Submitted by:</strong> {complaint.userName}</Col>}
            {complaint.departmentHeadName && <Col md={6}><strong>Department head:</strong> {complaint.departmentHeadName}</Col>}
            <Col md={6}><strong>Assigned employee:</strong> {complaint.assignedStaffName || 'Awaiting department assignment'}</Col>
          </Row>
          {editingContent ? (
            <div className="border-top pt-3 mt-3">
              <Form.Group className="mb-3">
                <Form.Label>Complaint title</Form.Label>
                <Form.Control
                  value={editTitle}
                  maxLength={200}
                  onChange={(event) => setEditTitle(event.target.value)}
                />
                <Form.Text className="text-muted">{editTitle.length}/200 characters</Form.Text>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={5}
                  value={editDescription}
                  maxLength={10000}
                  onChange={(event) => setEditDescription(event.target.value)}
                />
              </Form.Group>
              <div className="d-flex gap-2">
                <Button
                  size="sm"
                  disabled={busy || !editTitle.trim() || !editDescription.trim()}
                  onClick={saveOwnContent}
                >
                  {busy ? 'Saving...' : 'Save changes'}
                </Button>
                <Button size="sm" variant="outline-secondary" disabled={busy} onClick={cancelEditingContent}>Cancel</Button>
              </div>
            </div>
          ) : (
            <>
              <p className="mb-2">{complaint.description}</p>
              {canEditOwnContent && (
                <Button size="sm" variant="outline-primary" className="mt-2" onClick={startEditingContent}>
                  Edit title &amp; description
                </Button>
              )}
              {isUser && !canEditOwnContent && (
                <Alert variant="secondary" className="py-2 mt-3 mb-0">
                  Editing is locked because this complaint has been resolved or closed.
                </Alert>
              )}
            </>
          )}
          {complaint.attachmentUrl && (
            <div><Button variant="link" className="p-0 mt-2" onClick={openAttachment}>View attachment</Button></div>
          )}
        </Card.Body>
      </Card>

      <Card className="border-0 shadow-sm mb-3">
        <Card.Body>
          <h5 className="fw-bold mb-3">Routing workflow</h5>
          <Row className="g-3 routing-workflow">
            <Col md={4}>
              <div className={`routing-step ${complaint.departmentName ? 'complete' : 'pending'}`}>
                <div className="routing-step-number">1</div>
                <div><strong>Department queue</strong><div className="small text-muted">{complaint.departmentName || 'Awaiting admin routing'}</div></div>
              </div>
            </Col>
            <Col md={4}>
              <div className={`routing-step ${complaint.departmentHeadName ? 'complete' : 'pending'}`}>
                <div className="routing-step-number">2</div>
                <div><strong>Department head</strong><div className="small text-muted">{complaint.departmentHeadName || 'Available after routing'}</div></div>
              </div>
            </Col>
            <Col md={4}>
              <div className={`routing-step ${complaint.assignedStaffName ? 'complete' : 'pending'}`}>
                <div className="routing-step-number">3</div>
                <div><strong>Assigned employee</strong><div className="small text-muted">{complaint.assignedStaffName || (complaint.departmentName ? 'Awaiting head assignment' : 'Not assigned')}</div></div>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {(isAdmin || isHead || isStaff) && (
        <Card className="border-0 shadow-sm mb-3">
          <Card.Body>
            <h5 className="fw-bold">Workflow actions</h5>
            <Row className="g-3 align-items-end">
              <Col md={isAdmin ? 4 : 6}>
                <Form.Label>Status</Form.Label>
                <Form.Select value={status} onChange={(e) => setStatus(e.target.value)}>
                  {(isStaff ? [...new Set([complaint.status, 'IN_PROGRESS', 'RESOLVED'])] : STATUSES).map((s) => <option key={s}>{s}</option>)}
                </Form.Select>
                <Button className="mt-2" size="sm" disabled={busy} onClick={saveStatus}>Save status</Button>
              </Col>
              {isAdmin && <Col md={4}>
                <Form.Label>Priority</Form.Label>
                <Form.Select value={priority} onChange={(e) => setPriority(e.target.value)}>
                  {PRIORITIES.map((s) => <option key={s}>{s}</option>)}
                </Form.Select>
                <Button className="mt-2" size="sm" disabled={busy} onClick={savePriority}>Save priority</Button>
              </Col>}
              {isAdmin && <Col md={4}>
                <Form.Label>Department</Form.Label>
                <Form.Select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
                  <option value="">Unassigned</option>
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </Form.Select>
                <Button className="mt-2" size="sm" disabled={busy} onClick={saveDepartment}>Save department</Button>
              </Col>}
              {isHead && <Col md={6}>
                <Form.Label>Assign department employee</Form.Label>
                <Form.Select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
                  <option value="">Select an employee</option>
                  {assignees.map((member) => <option key={member.id} value={member.id}>{member.name} — {member.designation}</option>)}
                </Form.Select>
                <Button className="mt-2" size="sm" disabled={busy || !assigneeId} onClick={saveAssignee}>Assign employee</Button>
              </Col>}
            </Row>
            <Form.Group className="mt-3">
              <Form.Label>Add comment</Form.Label>
              <Form.Control as="textarea" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Your complaint has been reviewed and forwarded to the technical team." />
              <Button className="mt-2" disabled={busy || comment.trim().length < 3} onClick={saveComment}>
                {busy ? 'Saving changes...' : 'Add comment'}
              </Button>
            </Form.Group>
          </Card.Body>
        </Card>
      )}

      <Card className="border-0 shadow-sm">
        <Card.Body>
          <h5 className="fw-bold">Updates</h5>
          {(complaint.comments || []).length === 0 && <p className="text-muted mb-0">No administrator comments yet.</p>}
          {(complaint.comments || []).map((c) => (
            <div key={c.id} className="border-bottom py-2">
              <div className="fw-semibold">{c.author} <span className="text-muted small">({c.authorRole})</span></div>
              <div>{c.comment}</div>
              <div className="small text-muted">{formatDate(c.createdAt)}</div>
            </div>
          ))}
        </Card.Body>
      </Card>
    </Container>
  );
}
