import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: 520 }}>
      <Card className="shadow border-0">
        <Card.Body className="p-4">
          <h3 className="fw-bold" style={{ color: '#0b3d91' }}>Create account</h3>
          <p className="text-muted">New accounts are created as USER. Admin accounts are seeded separately.</p>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={submit}>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control name="name" value={form.name} onChange={onChange} required />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" name="email" value={form.email} onChange={onChange} required />
            </Form.Group>
            <Form.Group className="mb-4">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" name="password" value={form.password} onChange={onChange} required minLength={6} />
            </Form.Group>
            <Button type="submit" className="w-100" disabled={loading} style={{ background: '#0b3d91', border: 0 }}>
              {loading ? 'Creating account…' : 'Register'}
            </Button>
          </Form>
          <div className="text-center mt-3">
            <Link to="/login">Already registered? Sign in</Link>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
}
