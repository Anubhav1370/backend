import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar as BSNavbar, Nav, Container, Dropdown } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { roleName } from '../portal';

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, role } = useAuth();

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <BSNavbar expand="lg" className="bg-white shadow-sm">
      <Container>
        <BSNavbar.Brand as={Link} to="/" className="fw-bold" style={{ color: '#0b3d91' }}>
          Complaint Portal
        </BSNavbar.Brand>
        <BSNavbar.Toggle />
        <BSNavbar.Collapse>
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            {(!isAuthenticated || role === 'USER') && (
              <Nav.Link as={Link} to={isAuthenticated ? '/complaints/new' : '/login'}>New Complaint</Nav.Link>
            )}
            {isAuthenticated && <Nav.Link as={Link} to="/dashboard">Dashboard</Nav.Link>}
            {role === 'ADMIN' && <Nav.Link as={Link} to="/admin">Admin</Nav.Link>}
            {role === 'DEPARTMENT_HEAD' && <Nav.Link as={Link} to="/dashboard">Department Queue</Nav.Link>}
            {role === 'STAFF' && <Nav.Link as={Link} to="/dashboard">My Assignments</Nav.Link>}
          </Nav>
          <Nav>
            {isAuthenticated ? (
              <Dropdown align="end">
                <Dropdown.Toggle variant="outline-primary" size="sm">{user.name}</Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Header>{roleName(role)}</Dropdown.Header>
                  <Dropdown.Item as={Link} to="/dashboard">Dashboard</Dropdown.Item>
                  {role === 'ADMIN' && <Dropdown.Item as={Link} to="/admin">Admin console</Dropdown.Item>}
                  <Dropdown.Item onClick={onLogout}>Logout</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <>
                <Nav.Link as={Link} to="/login" className="fw-semibold">Login</Nav.Link>
                <Nav.Link as={Link} to="/register" className="fw-semibold">Register</Nav.Link>
              </>
            )}
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
}
