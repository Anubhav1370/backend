import React from 'react';
import { Accordion, Badge, Button, Card, Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { number: '01', title: 'Submit with clarity', text: 'Describe the issue, choose a category and priority, select a department, and attach supporting evidence.' },
  { number: '02', title: 'Track every update', text: 'See current status, last activity, assignment, priority, and administrator comments from one details page.' },
  { number: '03', title: 'Resolve with ownership', text: 'Administrators manage queues, assign departments, maintain staff records, and keep users informed.' }
];

const faqs = [
  ['Who can submit a complaint?', 'Any registered USER can submit and track complaints. Registration is free and creates a standard user account.'],
  ['Can another user see my complaint?', 'No. Complaint ownership is enforced by the backend. Users can only view their own records, while ADMIN accounts can manage all complaints.'],
  ['What happens after I submit?', 'The complaint begins as OPEN. An administrator can move it to IN PROGRESS, RESOLVED, and finally CLOSED while adding updates.'],
  ['What should I attach?', 'You may attach a relevant image, PDF, document, or text file up to 5MB. Attachments are protected by the same authorization checks as complaint details.'],
  ['How do I know which department to choose?', 'Choose the closest matching department, or leave it unassigned. An administrator can review and assign the correct department later.']
];

export default function Home() {
  const { isAuthenticated, role } = useAuth();
  const primaryPath = isAuthenticated ? (role === 'ADMIN' ? '/admin' : '/complaints/new') : '/register';
  const primaryLabel = isAuthenticated ? (role === 'ADMIN' ? 'Open admin workspace' : 'Create a complaint') : 'Create your account';

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <Container className="position-relative py-5">
          <Row className="align-items-center g-5 py-lg-4">
            <Col lg={7}>
              <Badge bg="light" text="primary" className="hero-eyebrow mb-3">A clearer way to get help</Badge>
              <h1 className="home-hero-title">Raise concerns.<br />Track progress.<br /><span>Get resolution.</span></h1>
              <p className="home-hero-copy">One secure place for service requests, academic concerns, billing issues, technical support, and campus facilities.</p>
              <div className="d-flex flex-wrap gap-3 mt-4">
                <Button as={Link} to={primaryPath} size="lg" variant="light" className="px-4 fw-semibold">{primaryLabel}</Button>
                <Button as={Link} to={isAuthenticated ? '/dashboard' : '/login'} size="lg" variant="outline-light" className="px-4">
                  {isAuthenticated ? 'View my dashboard' : 'Sign in'}
                </Button>
              </div>
              <div className="hero-trust-row mt-4">
                <span>JWT-secured access</span><span>Private complaint tracking</span><span>Real administrator updates</span>
              </div>
            </Col>
            <Col lg={5}>
              <Card className="hero-workflow-card border-0">
                <Card.Body className="p-4 p-xl-5">
                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div><div className="small text-uppercase text-muted fw-semibold">Request journey</div><h4 className="fw-bold mb-0">Simple by design</h4></div>
                    <div className="workflow-check">✓</div>
                  </div>
                  {['Complaint submitted', 'Department review', 'Work in progress', 'Resolution confirmed'].map((label, index) => (
                    <div className="workflow-row" key={label}>
                      <span className={`workflow-dot ${index === 0 ? 'active' : ''}`}>{index + 1}</span>
                      <div><div className="fw-semibold">{label}</div><div className="small text-muted">{['OPEN', 'OPEN / REVIEW', 'IN_PROGRESS', 'RESOLVED / CLOSED'][index]}</div></div>
                    </div>
                  ))}
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="py-5 bg-white">
        <Container className="py-lg-4">
          <div className="section-kicker">Built for accountability</div>
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <h2 className="section-title mb-0">From concern to closure,<br />without losing context.</h2>
            <p className="text-muted mb-0 feature-intro">Every visible action connects to the REST API and relational database—no fake queues or placeholder statistics.</p>
          </div>
          <Row className="g-4">
            {features.map((feature) => (
              <Col md={4} key={feature.number}>
                <Card className="feature-card h-100 border-0">
                  <Card.Body className="p-4">
                    <span className="feature-number">{feature.number}</span>
                    <h4 className="fw-bold mt-4">{feature.title}</h4>
                    <p className="text-muted mb-0">{feature.text}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      <section className="home-departments py-5">
        <Container className="py-lg-4 text-center">
          <div className="section-kicker">One coordinated portal</div>
          <h2 className="section-title">The right request reaches the right team.</h2>
          <p className="text-muted mx-auto mb-4" style={{ maxWidth: 720 }}>Technical support, examinations, accounts, administration, maintenance, library services, and student affairs share one consistent workflow.</p>
          <div className="department-pills">
            {['Computer Science / IT', 'Examination', 'Accounts & Finance', 'Administration', 'Infrastructure', 'Library', 'Student Affairs'].map((department) => <span key={department}>{department}</span>)}
          </div>
        </Container>
      </section>

      <section className="py-5 bg-white">
        <Container className="py-lg-4">
          <Row className="g-5 align-items-start">
            <Col lg={5}>
              <div className="section-kicker">Frequently asked questions</div>
              <h2 className="section-title">Helpful answers before you submit.</h2>
              <p className="text-muted">Still unsure? Sign in and create a clear request. An administrator can correct the department and provide updates.</p>
              <Button as={Link} to={primaryPath} variant="primary">{primaryLabel}</Button>
            </Col>
            <Col lg={7}>
              <Accordion flush className="home-faq">
                {faqs.map(([question, answer], index) => (
                  <Accordion.Item eventKey={String(index)} key={question}>
                    <Accordion.Header>{question}</Accordion.Header>
                    <Accordion.Body>{answer}</Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="home-cta py-5">
        <Container className="py-4 text-center">
          <h2 className="fw-bold">Ready to raise a request?</h2>
          <p className="mb-4">Create it in minutes and follow every update from your dashboard.</p>
          <Button as={Link} to={primaryPath} variant="light" size="lg" className="px-4 fw-semibold">{primaryLabel}</Button>
        </Container>
      </section>
    </div>
  );
}
