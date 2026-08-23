const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
require('dotenv').config({ path: path.join(__dirname, '.env') });
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config({ path: path.join(__dirname, 'config.env') });

const { initDb } = require('./config/db');
const { HttpError, fail } = require('./utils/http');

const app = express();
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Complaint portal API is running', timestamp: new Date().toISOString() });
});

app.use('/api/auth', require('./routes/auth.mysql'));
app.use('/api/complaints', require('./routes/complaints.mysql'));
app.use('/api/admin', require('./routes/admin.mysql'));
app.use('/api/departments', require('./routes/departments'));

app.use((err, req, res, next) => {
  if (err instanceof HttpError) return fail(res, err.message, err.status);
  if (err instanceof SyntaxError && Object.prototype.hasOwnProperty.call(err, 'body')) {
    return fail(res, 'Malformed JSON request body', 400);
  }
  if (err.code === 'LIMIT_FILE_SIZE') return fail(res, 'Attachment must be 5MB or smaller', 400);
  if (err.message && /Only images/.test(err.message)) return fail(res, err.message, 400);
  console.error(err);
  return fail(res, 'An unexpected error occurred', 500);
});

app.use('*', (req, res) => fail(res, 'Route not found', 404));

const PORT = process.env.PORT || 5000;

async function start() {
  await initDb();
  const server = http.createServer(app);
  server.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
