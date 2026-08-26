# Complaint & Service Request Management Portal

## Project overview

The Complaint & Service Request Management Portal is a full-stack web application for submitting, routing, tracking, and resolving institutional complaints. Users can raise and monitor requests, administrators route them to the correct department, department heads assign employees, and assigned staff provide progress updates through a protected workflow.

The project connects a React frontend to an Express REST API and relational database. It includes realistic demonstration data, JWT-based authorization, protected attachments, SQL documentation, a zero-setup SQLite development database, and an optional MySQL 8 configuration. It is designed to be easy to run, demonstrate, and explain during a technical interview.

## Features

- User registration and JWT login/logout
- Role-based access: **USER**, **ADMIN**, **DEPARTMENT_HEAD**, and **STAFF**
- Create complaints with category, priority, optional department and attachment
- Unique complaint numbers (`GRV-2026-00001`)
- User dashboard with filters (status, priority, category, department)
- Requesters can edit only their own complaint title and description while it is OPEN or IN_PROGRESS
- Admin dashboard with live statistics and search/filters
- Admin-managed department staff directory with activate/deactivate controls
- Operational routing: admin → department head → assigned department employee
- Department queue for heads and personal work queue for employees
- Status workflow: OPEN → IN_PROGRESS → RESOLVED → CLOSED
- Priority: LOW, MEDIUM, HIGH
- Administrator comments stored in `complaint_comments`
- Optional file attachments protected by the same JWT ownership checks as complaint details
- Ownership checks on every complaint API
- Presentation-ready home page with process guidance, departments, FAQs, and calls to action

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

Tables: `users`, `departments`, `staff_members`, `complaints`, `complaint_comments`.

Relationships:

- users 1 → many complaints
- departments 1 → many complaints
- departments 1 → many staff_members
- users 1 → optional staff_members login profile
- complaints many → optional assigned staff_member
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
| Edit title / description | Own active complaint only | Yes |
| Change status / priority | No | Yes |
| Add comments | No | Yes |
| Admin statistics | No | Yes |
| View and maintain department staff | No | Yes |

Department heads can only view complaints routed to their department and assign active employees from that department. Staff can only view their own assignments, post progress updates, and move work to `IN_PROGRESS` or `RESOLVED`. The admin retains global routing and closure control.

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
| PATCH | `/api/complaints/:id/content` | USER | own OPEN/IN_PROGRESS complaint; title/description only |
| PUT | `/api/complaints/:id` | ADMIN | |
| DELETE | `/api/complaints/:id` | Auth | USER only if OPEN |
| PUT | `/api/complaints/:id/status` | ADMIN | |
| PUT | `/api/complaints/:id/priority` | ADMIN | |
| POST | `/api/complaints/:id/comments` | ADMIN | |
| GET | `/api/admin/stats` | ADMIN | live counts |
| GET | `/api/admin/staff` | ADMIN | search/filter staff directory |
| POST | `/api/admin/staff` | ADMIN | create a staff directory record |
| PATCH | `/api/admin/staff/:id` | ADMIN | activate/deactivate a staff member |
| GET | `/api/complaints/:id/assignees` | ADMIN/DEPARTMENT_HEAD | eligible employees in complaint department |
| PUT | `/api/complaints/:id/assignee` | DEPARTMENT_HEAD | assign employee and start work |

Query filters: `status`, `priority`, `category`, `department_id`, `q`.

## Setup instructions

1. Install Node.js 22.13+ (required by the zero-setup built-in SQLite fallback).
2. Optional: MySQL 8. Create database from `database/schema.sql`.
3. Copy `.env.example` to `backend/.env` and set `JWT_SECRET` and DB settings.
4. On Windows, run `start-all.bat` for dependency installation, sample data, and both development servers.

To rebuild the complete presentation dataset at any time, run `npm run seed:demo` from `backend/`. This intentionally replaces local demo records with 1 admin, 10 users, 7 department-head accounts, 21 employee accounts, 15 complaints, assignments, and timeline comments.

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
| USER | user1@egrievance.test through user10@egrievance.test |
| DEPARTMENT_HEAD | staff1, staff5, staff9, staff13, staff17, staff21, staff25 `@egrievance.test` |
| STAFF | all remaining staff1–staff28 accounts |

The 15 seeded complaints cover every status, all priority levels, several categories, department queues, employee assignments, and intentionally unassigned requests. Every active staff directory entry has a real login account.

## Running backend

```bash
cd backend
npm install
npm run seed:demo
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

- `ai-prompt/complaint-analysis.md` — reusable JSON classification prompt plus five worked examples.
- `ai-prompt/master-development-prompt.md` — complete master prompt used to guide the portal's incremental development and final quality audit.

## Screenshots

### Home page

![Portal home page](<screenshots/1homepage.png>)

### Administrator dashboard

![Administrator dashboard](<screenshots/admin main dashboard.png>)

### Staff management

![Department staff management](<screenshots/admin staff manage dashboard.png>)

### Department employee assignment

![Assigned employee complaint](<screenshots/assigned employee complain dashboard.png>)

### User dashboard and complaint details

![User dashboard](<screenshots/user dasboard.png>)

![User complaint details](<screenshots/user seeing details dashboard.png>)

Additional walkthrough screenshots are available in the `screenshots/` directory.

## AI tools used

**OpenAI Codex** was used as an AI-assisted development partner for this project. Codex helped with:

- inspecting and understanding the original codebase;
- planning the relational architecture and role-based workflow;
- implementing and refactoring frontend, backend, database, and seed-data changes;
- diagnosing runtime, authorization, and integration problems;
- running syntax checks, production builds, API tests, and end-to-end workflow verification;
- improving the README, API documentation, setup instructions, and GitHub deliverable;
- reviewing the repository for generated files, secrets, duplicate code, and unnecessary artifacts.

The implementation was developed iteratively and verified against the running application. Codex accelerated development, but the repository remains a conventional React, Express, and SQL project that can be understood, run, and maintained without an AI service.

The runtime portal does **not** call OpenAI, Codex, or any paid AI API. The files in `ai-prompt/` are documentation and reusable prompt artifacts only; they do not introduce an external runtime dependency.
