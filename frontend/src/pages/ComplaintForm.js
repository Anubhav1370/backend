import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import * as complaintService from '../services/complaintService';
import { CATEGORIES, PRIORITIES } from '../portal';
import { toast } from 'react-toastify';

export default function ComplaintForm() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'MEDIUM',
    department_id: '',
    attachment: null
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    complaintService.getDepartments().then((r) => setDepartments(r.data.data.departments || [])).catch(() => {});
  }, []);

  const onChange = (e) => {
    const { name, value, files } = e.target;
    if (files) setForm((s) => ({ ...s, attachment: files[0] }));
    else setForm((s) => ({ ...s, [name]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = new FormData();
      data.append('title', form.title);
      data.append('description', form.description);
      data.append('category', form.category);
      data.append('priority', form.priority);
      if (form.department_id) data.append('department_id', form.department_id);
      if (form.attachment) data.append('attachment', form.attachment);
      const res = await complaintService.createComplaint(data);
      const created = res.data.data.complaint;
      toast.success('Complaint created successfully.');
      navigate(`/complaints/${created.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-4" style={{ maxWidth: 760 }}>
      <Card className="shadow-sm border-0">
        <Card.Body className="p-4">
          <h3 className="fw-bold" style={{ color: '#0b3d91' }}>Create complaint</h3>
          <p className="text-muted">Required: title, description, category, and priority. Department and attachment are optional.</p>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={onSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control name="title" value={form.title} onChange={onChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control as="textarea" rows={5} name="description" value={form.description} onChange={onChange} required />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select name="category" value={form.category} onChange={onChange} required>
                    <option value="">Select</option>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Priority</Form.Label>
                  <Form.Select name="priority" value={form.priority} onChange={onChange} required>
                    {PRIORITIES.map((c) => <option key={c}>{c}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Department (optional)</Form.Label>
              <Form.Select name="department_id" value={form.department_id} onChange={onChange}>
                <option value="">Unassigned</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label>Attachment (optional)</Form.Label>
              <Form.Control type="file" name="attachment" onChange={onChange} />
            </Form.Group>
            <Button type="submit" disabled={loading} style={{ background: '#0b3d91', border: 0 }}>
              {loading ? 'Submitting complaint...' : 'Submit complaint'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}
