# Complaint & Service Request Management Portal

Web portal for students and staff to file, track, and resolve complaints. Users manage their own requests. Administrators review everything, update status and priority, and leave comments.

## Features

- User registration and JWT login/logout
- Role-based access: **USER** and **ADMIN**
- Create complaints with category, priority, optional department and attachment
- Unique complaint numbers (`GRV-2026-00001`)
- User dashboard with filters (status, priority, category, department)
- Admin dashboard with live statistics and search/filters
- Status workflow: OPEN → IN_PROGRESS → RESOLVED → CLOSED
- Priority: LOW, MEDIUM, HIGH
- Administrator comments stored in `complaint_comments`
- Optional file attachments protected by the same JWT ownership checks as complaint details
- Ownership checks on every complaint API

## Technology stack

- Frontend: React 18, React Router, Axios, Bootstrap, React Toastify
- Backend: Node.js, Express, JWT, bcryptjs, Multer
- Database: MySQL 8 (assignment schema) with a zero-setup SQLite fallback using Node's built-in driver

## Architecture

```
Browser (React)
    → REST /api (Express + JWT)
        → services
            → MySQL or SQLite
```

Authorization is enforced in Express middleware and complaint services, not only in the UI.

## Folder structure

```
frontend/          React app
backend/           Express API
  config/          DB + constants
  controllers/
  middleware/
  routes/
  services/
  scripts/seed.js
database/
  schema.sql       MySQL schema
  queries.sql      Five reporting queries
ai-prompt/
  complaint-analysis.md
```

## Database design

Tables: `users`, `departments`, `complaints`, `complaint_comments`.

Relationships:

- users 1 → many complaints
- departments 1 → many complaints
- complaints 1 → many complaint_comments
- users 1 → many complaint_comments

See `database/schema.sql` for keys, foreign keys, and indexes.

## Authentication

- `POST /api/auth/register` — always creates role USER; passwords hashed with bcrypt
- `POST /api/auth/login` — returns JWT `{ id, role }`
- `GET /api/auth/me` — current user
- Frontend stores JWT in `localStorage` and sends `Authorization: Bearer`

## Authorization

| Action | USER | ADMIN |
| --- | --- | --- |
| Register / login | Yes | Yes |
| Create complaint | Yes | Yes |
| List own complaints | Yes | Yes (sees all) |
| View another user's complaint | No (403) | Yes |
| Change status / priority | No | Yes |
| Add comments | No | Yes |
| Admin statistics | No | Yes |

## API documentation

| Method | Path | Who | Notes |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | USER only |
| POST | `/api/auth/login` | Public | email + password |
| GET | `/api/auth/me` | Auth | |
| GET | `/api/departments` | Public | |
| GET | `/api/complaints/meta` | Public | categories, statuses |
| GET | `/api/complaints` | Auth | USER = own rows; query filters |
| POST | `/api/complaints` | Auth | multipart optional |
| GET | `/api/complaints/:id` | Auth | ownership check |
| PUT | `/api/complaints/:id` | ADMIN | |
| DELETE | `/api/complaints/:id` | Auth | USER only if OPEN |
| PUT | `/api/complaints/:id/status` | ADMIN | |
| PUT | `/api/complaints/:id/priority` | ADMIN | |
| POST | `/api/complaints/:id/comments` | ADMIN | |
| GET | `/api/admin/stats` | ADMIN | live counts |

Query filters: `status`, `priority`, `category`, `department_id`, `q`.

## Setup instructions

1. Install Node.js 22.13+ (required by the zero-setup built-in SQLite fallback).
2. Optional: MySQL 8. Create database from `database/schema.sql`.
3. Copy `.env.example` to `backend/.env` and set `JWT_SECRET` and DB settings.
4. On Windows, run `start-all.bat` for dependency installation, sample data, and both development servers.

## Environment variables

See `.env.example`.

- `DB_CLIENT=mysql` to use MySQL
- If MySQL connection fails, the API falls back to `backend/data/portal.sqlite`
- Set `DB_CLIENT=sqlite` to explicitly use the zero-setup local database.

## Database setup (MySQL)

```bash
mysql -u root -p < database/schema.sql
```

Then set `DB_PASSWORD` in `backend/.env` and run `npm run seed` in `backend/`.

## Sample credentials (development only)

Password for all seeded accounts: `Demo@123`

| Role | Email |
| --- | --- |
| ADMIN | admin@egrievance.test |
| USER | user1@egrievance.test |
| USER | user2@egrievance.test |
| USER | user3@egrievance.test |

## Running backend

```bash
cd backend
npm install
npm run seed
npm start
```

API: http://localhost:5000/api/health

## Running frontend

```bash
cd frontend
npm install
npm start
```

App: http://localhost:3000

## SQL queries

`database/queries.sql` includes:

1. All OPEN complaints
2. All HIGH priority complaints
3. Count by category
4. Count by status
5. Users with the most complaints

## AI prompt

`ai-prompt/complaint-analysis.md` — reusable JSON classification prompt plus five worked examples.

## Screenshots

Add images to `screenshots/` if you capture the running UI.

## AI/Vibe coding tools used

Developed in Cursor with an AI coding assistant. The runtime application does not call a paid AI API.
