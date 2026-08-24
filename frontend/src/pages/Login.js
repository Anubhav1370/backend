import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Form, Button, Alert, Table } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const DEMOS = [
  ['Admin', 'admin@egrievance.test'],
  ['IT Department Head', 'staff1@egrievance.test'],
  ['IT Employee', 'staff2@egrievance.test'],
  ['User 1', 'user1@egrievance.test'],
  ['User 2', 'user2@egrievance.test'],
  ['User 3', 'user3@egrievance.test']
];

export default function Login() {
  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: 'Demo@123' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (isAuthenticated) navigate(role === 'ADMIN' ? '/admin' : '/dashboard', { replace: true });
  }, [isAuthenticated, role, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(form.email, form.password);
      navigate(user.role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center" style={{ background: '#eef2f7' }}>
      <Container className="py-5">
        <Row className="g-4 justify-content-center">
          <Col md={6} lg={5}>
            <Card className="shadow border-0">
              <Card.Body className="p-4 p-md-5">
                <h3 className="fw-bold" style={{ color: '#0b3d91' }}>Sign in</h3>
                <p className="text-muted">Users, administrators, department heads, and staff use this page.</p>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={submit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="user1@egrievance.test" />
                  </Form.Group>
                  <Form.Group className="mb-4">
                    <Form.Label>Password</Form.Label>
                    <Form.Control type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                  </Form.Group>
                  <Button type="submit" className="w-100" disabled={loading} style={{ background: '#0b3d91', border: 0 }}>
                    {loading ? 'Signing in…' : 'Sign in'}
                  </Button>
                </Form>
                <div className="text-center mt-3">
                  <Link to="/register">Create a user account</Link>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={6} lg={5}>
            <Card className="shadow border-0">
              <Card.Body>
                <h5 className="fw-bold">Demo accounts</h5>
                <p className="small text-muted">Development password: <strong>Demo@123</strong></p>
                <Table size="sm" hover responsive>
                  <thead><tr><th>Role</th><th>Email</th><th /></tr></thead>
                  <tbody>
                    {DEMOS.map(([label, email]) => (
                      <tr key={email}>
                        <td>{label}</td>
                        <td className="small">{email}</td>
                        <td>
                          <Button size="sm" variant="outline-primary" onClick={() => setForm({ email, password: 'Demo@123' })}>Use</Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
