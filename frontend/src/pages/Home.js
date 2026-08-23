import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { isAuthenticated, role } = useAuth();
  return (
    <div className="bg-light min-vh-100">
      <div style={{ background: 'linear-gradient(135deg, #0b3d91 0%, #1a5fb4 55%, #0a3a6b 100%)', color: '#fff' }}>
        <Container className="py-5">
          <h1 className="display-5 fw-bold">Complaint &amp; Service Request Portal</h1>
          <p className="lead mb-4" style={{ maxWidth: 720 }}>
            Submit requests, track status, and receive administrator updates in one place.
          </p>
          <div className="d-flex flex-wrap gap-2">
            <Button as={Link} to={isAuthenticated ? (role === 'ADMIN' ? '/admin' : '/complaints/new') : '/register'} size="lg" variant="light">
              {isAuthenticated ? (role === 'ADMIN' ? 'Open admin dashboard' : 'Create a complaint') : 'Register'}
            </Button>
            <Button as={Link} to="/login" size="lg" variant="outline-light">Login</Button>
          </div>
        </Container>
      </div>
      <Container className="py-5">
        <Row className="g-4">
          <Col md={4}>
            <Card className="border-0 shadow-sm h-100"><Card.Body>
              <h5 className="fw-bold">For users</h5>
              <p className="text-muted mb-0">Register, file a complaint, filter your list, and read administrator comments.</p>
            </Card.Body></Card>
          </Col>
          <Col md={4}>
            <Card className="border-0 shadow-sm h-100"><Card.Body>
              <h5 className="fw-bold">For administrators</h5>
              <p className="text-muted mb-0">Review all complaints, change status and priority, assign a department, and add updates.</p>
            </Card.Body></Card>
          </Col>
          <Col md={4}>
            <Card className="border-0 shadow-sm h-100"><Card.Body>
              <h5 className="fw-bold">Workflow</h5>
              <p className="text-muted mb-0">OPEN → IN PROGRESS → RESOLVED → CLOSED. Priority: LOW, MEDIUM, HIGH.</p>
            </Card.Body></Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
