# MASTER DEVELOPMENT PROMPT

## E-Grievance / Complaint & Service Request Management Portal

You are a senior full-stack engineer responsible for transforming an existing E-Grievance Portal codebase into a polished, reliable, interview-ready **Complaint & Service Request Management Portal**.

I will provide you with an existing project/codebase. **DO NOT immediately rebuild the project from scratch.**

Your first responsibility is to inspect and understand the existing architecture, frontend, backend, database models, authentication, APIs, components, routes, workflows, and styling.

Then incrementally modify and improve the existing application so that it fully satisfies the technical test requirements while preserving useful existing functionality and UI wherever practical.

The final application must feel like a coherent, professionally designed product rather than a collection of disconnected features.

---

# 1. PRIMARY OBJECTIVE

Build a complete web-based Complaint & Service Request Management Portal where:

### USER can:

* Register
* Login
* Logout
* Access authenticated pages
* Create complaints/service requests
* View their own complaints
* Filter their complaints
* View complaint details
* Track complaint status
* View admin comments/updates
* View attachments when available

### ADMIN can:

* Login
* View all complaints
* Search/filter complaints
* View complaint details
* Change complaint status
* Change complaint priority
* Add administrative comments
* Assign/select department where appropriate
* View basic statistics
* Manage complaints without being able to break authorization rules

The application must be fully functional from frontend → REST API → database.

Do not implement fake buttons, fake statistics, placeholder workflows, or UI actions that do nothing.

Every visible action must either work correctly or be intentionally removed.

---

# 2. IMPORTANT: INSPECT THE EXISTING PROJECT FIRST

Before making changes:

1. Inspect the entire repository.
2. Identify:

   * frontend framework
   * backend framework
   * database
   * models
   * controllers
   * routes
   * middleware
   * authentication implementation
   * authorization implementation
   * existing dashboards
   * complaint workflow
   * department system
   * notification system
   * attachment system
   * existing API structure
3. Identify which existing features can be reused.
4. Identify features that conflict with the technical assignment.
5. Identify broken/incomplete functionality.
6. Produce a concise internal implementation plan before modifying major files.

Do not delete working functionality simply because it is implemented differently.

Prefer:

> reuse → refactor → simplify → replace only when necessary.

---

# 3. TECHNOLOGY TARGET

Use the following architecture unless the existing project makes a technically justified alternative necessary.

## Frontend

* React
* React Router
* Axios
* Bootstrap or the existing styling system
* Responsive design
* Reusable components
* Protected routes

## Backend

* Node.js
* Express.js
* REST APIs
* JWT authentication
* bcrypt/password hashing
* Middleware-based authorization
* Proper controller/service separation

## Database

Use a relational database:

* MySQL preferred

The existing MongoDB/Mongoose implementation should be migrated/refactored where necessary to a relational design.

Do NOT keep MongoDB as the primary database if doing so prevents satisfying the relational database and SQL requirements.

---

# 4. DO NOT OVERENGINEER

The original project may contain complex university grievance workflows such as:

* HOD
* Assistant HOD
* Teacher
* Faculty
* SGRC
* Coordinator
* Higher Authority
* Master Admin
* Transfer workflows
* Escalation
* SLA
* Complex notification systems
* Real-time sockets
* Multiple approval levels

These features may exist in the current project.

Do NOT allow this complexity to make the technical-test version difficult to understand.

The assignment requires two primary roles:

USER
ADMIN

Therefore the final assignment-facing workflow should primarily use:

USER
ADMIN

Existing advanced features may be retained internally if they do not interfere with the assignment, but they should not make the core workflow confusing.

Do not create unnecessary complexity merely to make the project appear larger.

The evaluator should be able to understand the system quickly.

---

# 5. ROLE-BASED AUTHORIZATION

Implement clear authorization.

## USER permissions

A USER can:

* create a complaint
* view their complaints
* view their own complaint details
* filter their own complaints
* view comments/updates on their complaints

A USER must NOT be able to:

* view another user's complaint
* modify another user's complaint
* access admin dashboard
* change complaint status through admin APIs
* change complaint priority through admin APIs
* add administrative comments through admin-only APIs
* access admin statistics

## ADMIN permissions

ADMIN can:

* view all complaints
* view any complaint
* filter all complaints
* change status
* change priority
* add comments
* view statistics
* optionally filter by department
* manage complaint records as required

Authorization must be enforced on the BACKEND.

Do not rely only on hiding frontend buttons.

For every protected API:

1. Verify JWT.
2. Identify authenticated user.
3. Verify role/ownership.
4. Allow or reject the operation.
5. Return appropriate HTTP status.

---

# 6. JWT AUTHENTICATION

Implement a clean JWT authentication system.

## Registration

POST:

/api/auth/register

Required:

* name
* email
* password
* role should default to USER

Do not allow normal users to register themselves as ADMIN.

Admin accounts should be seeded manually or created through a controlled mechanism.

Hash passwords using bcrypt.

Never store plaintext passwords.

## Login

POST:

/api/auth/login

Verify:

* email
* password

Return a JWT containing appropriate identity information such as:

* user ID
* role

The frontend should store the authentication state safely according to the application's architecture.

All protected requests must send the JWT.

## Logout

Implement frontend logout that:

* clears authentication state
* removes stored token/session data
* redirects to login

---

# 7. DATABASE DESIGN

Use a clean relational database.

At minimum create:

## users

Fields:

* id
* name
* email
* password
* role
* department_id
* created_at
* updated_at

## departments

Fields:

* id
* name
* code
* created_at
* updated_at

## complaints

Fields:

* id
* complaint_number
* user_id
* department_id
* title
* description
* category
* priority
* status
* attachment_url
* created_at
* updated_at

## complaint_comments

Fields:

* id
* complaint_id
* user_id
* comment
* created_at

Use:

* primary keys
* foreign keys
* NOT NULL where appropriate
* UNIQUE constraints where appropriate
* timestamps
* sensible indexes

Relationships:

users 1 → many complaints

departments 1 → many complaints

complaints 1 → many complaint_comments

users 1 → many complaint_comments

Ensure foreign keys enforce data integrity.

---

# 8. DEPARTMENTS

Keep the department concept because it makes the application more realistic and is already present in the existing portal.

Use a controlled list such as:

* Computer Science / IT
* Examination
* Accounts & Finance
* Administration
* Infrastructure / Maintenance
* Library
* Student Affairs

Do not create excessive departments.

Department and category are different concepts.

Example:

Complaint:

"Unable to login to student portal"

Category:
Technical

Department:
Computer Science / IT

Priority:
High

Status:
OPEN

---

# 9. COMPLAINT CATEGORIES

Use a simple, consistent category system.

Preferred categories:

* Technical
* Billing
* Account
* Service
* Academic
* Infrastructure
* Other

Do not mix department names into category names.

Categories should be stored consistently in the database.

---

# 10. PRIORITY

Use only:

* LOW
* MEDIUM
* HIGH

Do not introduce unnecessary priority levels such as CRITICAL unless there is a very strong existing reason.

The UI should make priority visually understandable.

---

# 11. STATUS

Use the primary workflow:

OPEN
IN_PROGRESS
RESOLVED
CLOSED

The workflow should be understandable.

Recommended progression:

OPEN
↓
IN_PROGRESS
↓
RESOLVED
↓
CLOSED

Allow ADMIN to update status.

USER should not arbitrarily modify administrative status.

Display status clearly in:

* tables
* dashboard cards
* complaint details
* status history where available

---

# 12. COMPLAINT CREATION

Create a clean complaint form.

Required fields:

* title
* description
* category
* priority

Optional:

* department
* attachment URL/file

Automatically generate:

* complaint number
* created date
* updated date
* initial status = OPEN

Example complaint number:

GRV-2026-00001

Complaint numbers must be unique.

Validate:

* title is not empty
* description is not empty
* category is valid
* priority is valid

Return useful validation errors.

---

# 13. COMPLAINT LIST

USER dashboard must show only the authenticated user's complaints.

Display:

* Complaint ID/Number
* Title
* Category
* Priority
* Status
* Created Date
* Last Updated Date

Add filters:

* status
* priority
* category

Optional useful filter:

* department

Do not make filtering purely cosmetic.

Filters must actually affect the displayed data and/or API query.

---

# 14. ADMIN DASHBOARD

Create a professional admin dashboard.

At the top show:

### Total Complaints

### Open Complaints

### In Progress

### Resolved

### High Priority

These statistics must be calculated from actual database data.

Do not hardcode values.

Below the statistics show the complaint management table.

Columns:

* Complaint Number
* Title
* User
* Category
* Department
* Priority
* Status
* Created Date
* Last Updated
* Actions

Admin filters:

* status
* priority
* category
* department

Add search if practical.

---

# 15. ADMIN COMPLAINT MANAGEMENT

Admin complaint details must support:

## Change status

Dropdown:

OPEN
IN_PROGRESS
RESOLVED
CLOSED

Save through REST API.

## Change priority

Dropdown:

LOW
MEDIUM
HIGH

Save through REST API.

## Add comment

Admin can add a comment/update.

Example:

"Your complaint has been reviewed and forwarded to the technical team."

Store the comment in complaint_comments.

Display comments chronologically.

Every comment should show:

* author
* comment
* date/time

---

# 16. COMPLAINT DETAILS PAGE

Create a polished complaint details page.

Show:

* complaint number
* title
* description
* category
* department
* priority
* status
* created date
* updated date
* attachment
* comments/updates

For ADMIN:

Show controls for:

* status
* priority
* comment

For USER:

Show complaint information and updates but do not show admin management controls.

---

# 17. REST API DESIGN

Use clean REST endpoints.

Required/expected endpoints:

POST /api/auth/register
POST /api/auth/login

GET /api/complaints
GET /api/complaints/:id
POST /api/complaints
PUT /api/complaints/:id
DELETE /api/complaints/:id

PUT /api/complaints/:id/status
PUT /api/complaints/:id/priority

POST /api/complaints/:id/comments

GET /api/admin/stats

Add department endpoints only if actually required.

Do not create meaningless duplicate endpoints.

Use correct HTTP methods and status codes.

---

# 18. API RESPONSE FORMAT

Use consistent responses.

Success example:

{
"success": true,
"message": "Complaint created successfully",
"data": {...}
}

Error example:

{
"success": false,
"message": "You are not authorized to access this complaint"
}

Do not expose:

* passwords
* password hashes
* JWT secrets
* database credentials
* sensitive environment variables

---

# 19. VALIDATION AND ERROR HANDLING

Handle at minimum:

* invalid login
* duplicate email
* missing required fields
* invalid complaint ID
* complaint not found
* invalid status
* invalid priority
* invalid category
* unauthorized request
* forbidden request
* USER accessing another user's complaint
* ADMIN-only API accessed by USER
* malformed request body
* database errors

Use meaningful HTTP codes:

400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
500 Internal Server Error

Never expose raw database errors to the frontend.

---

# 20. FRONTEND ROUTING

Create clear routes.

Public:

/login
/register

USER:

/dashboard
/complaints/new
/complaints/:id

ADMIN:

/admin
/admin/complaints/:id

Use protected routes.

If a USER attempts to access an ADMIN route:

redirect or show an authorization error.

If an unauthenticated user accesses a protected route:

redirect to login.

If an authenticated USER refreshes the page:

authentication should remain valid until logout/token expiry.

---

# 21. UI/UX

The UI should look polished but not unnecessarily complicated.

Requirements:

* clean
* responsive
* consistent
* readable
* desktop-friendly
* mobile-friendly

Use consistent:

* spacing
* typography
* buttons
* badges
* cards
* tables
* forms
* alerts
* loading indicators

Use appropriate status badges.

Example:

OPEN
IN_PROGRESS
RESOLVED
CLOSED

Use priority badges for:

LOW
MEDIUM
HIGH

Do not overload pages with unnecessary animations.

Focus on usability.

---

# 22. LOADING STATES

Every API-driven screen should handle loading.

Examples:

"Loading complaints..."

"Loading dashboard..."

"Saving changes..."

"Submitting complaint..."

Disable submit buttons while requests are being processed to prevent duplicate submissions.

---

# 23. EMPTY STATES

If USER has no complaints:

Display a useful empty state:

"No complaints yet. Create your first complaint."

Provide a button:

"Create Complaint"

If ADMIN has no complaints:

"No complaints found."

---

# 24. SUCCESS/ERROR FEEDBACK

After actions:

Complaint created:

"Complaint created successfully."

Status updated:

"Complaint status updated successfully."

Priority updated:

"Complaint priority updated successfully."

Comment added:

"Comment added successfully."

Errors should clearly explain what went wrong.

Do not use silent failures.

---

# 25. ATTACHMENTS

If the existing project already has attachment support, preserve it where practical.

Attachment should be optional.

Do not make the attachment system unnecessarily complicated.

If an attachment exists:

* display it on complaint details
* allow the user/admin to access it appropriately

Validate allowed file types and reasonable file size if implementing actual uploads.

---

# 26. SQL REQUIREMENT

Create:

database/schema.sql

and:

database/queries.sql

The schema file must contain the complete relational database structure.

queries.sql must contain at least five meaningful queries.

Include:

1. Find all OPEN complaints.
2. Find all HIGH priority complaints.
3. Count complaints by category.
4. Count complaints by status.
5. Find users who have raised the highest number of complaints.

Add comments explaining each query.

The queries must work against the actual schema.

Do not provide fake/example SQL that doesn't correspond to the database.

---

# 27. SAMPLE DATA

Provide sample data for:

At least:

* 1 ADMIN
* 2–3 USERS
* several departments
* 8–15 complaints
* multiple categories
* multiple priorities
* multiple statuses
* several comments

Make the sample data useful for testing dashboard statistics and filters.

Do not put real passwords or secrets into the repository.

If sample credentials are provided, clearly mark them as development/test credentials.

---

# 28. AI PROMPT REQUIREMENT

Create:

ai-prompt/complaint-analysis.md

Create one reusable AI prompt.

Input:

complaint description

Output:

{
"category": "...",
"priority": "...",
"summary": "...",
"suggested_action": "..."
}

The prompt should instruct the AI to return valid JSON only.

Do not require a paid AI API.

The assignment only requires the prompt and testing/documentation.

---

# 29. TEST THE AI PROMPT

Provide at least five complaint examples.

For each:

* input complaint
* expected/actual AI output

Examples should represent different categories and priorities.

Include:

1. account/login issue
2. billing/fee issue
3. technical issue
4. service issue
5. infrastructure/academic issue

Keep the outputs concise and structured.

---

# 30. CODE STRUCTURE

Maintain a clean architecture.

Backend:

backend/
├── config/
├── controllers/
├── middleware/
├── routes/
├── services/
├── models/
├── utils/
└── server.js

Frontend:

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── context/
│   ├── routes/
│   └── utils/

Do not put the entire application inside:

* App.jsx
* server.js
* one controller
* one giant component

Separate:

* UI
* API calls
* business logic
* authentication
* database access

---

# 31. API SERVICE LAYER

Frontend API calls should preferably be centralized.

For example:

services/api.js

or:

services/authService.js
services/complaintService.js
services/adminService.js

Use Axios consistently.

Do not scatter raw Axios calls randomly throughout every component.

---

# 32. AUTHENTICATION CONTEXT

Create/use an authentication context or equivalent centralized authentication state.

It should expose information such as:

* current user
* role
* authentication status
* login()
* logout()

Avoid duplicating authentication logic across components.

---

# 33. DATABASE ACCESS

Do not directly write SQL/database logic inside route handlers everywhere.

Use a reasonable separation.

Example:

Route
↓
Controller
↓
Service
↓
Database/Repository

For a small project, don't over-engineer this into dozens of unnecessary layers, but maintain logical separation.

---

# 34. SECURITY

Implement basic security practices.

* bcrypt password hashing
* JWT authentication
* backend authorization
* environment variables
* input validation
* no secrets committed to Git
* no password returned in API responses
* no JWT secret in frontend
* appropriate CORS configuration
* safe error messages

Create:

.env.example

Example:

DB_HOST=
DB_PORT=
DB_NAME=
DB_USER=
DB_PASSWORD=
JWT_SECRET=
PORT=

Do not commit actual .env secrets.

---

# 35. DATABASE INDEXING

Add sensible indexes where useful.

For example:

* users.email
* complaints.user_id
* complaints.status
* complaints.priority
* complaints.category
* complaints.department_id

Do not add indexes blindly.

---

# 36. FILTER IMPLEMENTATION

For admin complaint filtering, support query parameters such as:

GET /api/complaints?status=OPEN

GET /api/complaints?priority=HIGH

GET /api/complaints?category=Technical

GET /api/complaints?department_id=1

Support combinations where practical.

Example:

GET /api/complaints?status=OPEN&priority=HIGH

Filtering must be performed correctly against the database.

---

# 37. DASHBOARD STATISTICS

Do not calculate statistics by downloading every complaint to the frontend if the backend can efficiently calculate them.

Prefer database aggregation/count queries.

Return:

{
"total": 25,
"open": 10,
"inProgress": 7,
"resolved": 6,
"highPriority": 5
}

The numbers must reflect the current database.

---

# 38. DELETE COMPLAINT

Implement DELETE if retained in the API.

However, be careful with authorization.

A USER may only delete their own complaint if the application's chosen business rules permit deletion.

ADMIN may manage/delete complaints if appropriate.

If deletion is not needed in the UI, don't create a dangerous delete button just because the endpoint exists.

Avoid accidental destructive actions.

---

# 39. DATA OWNERSHIP CHECK

This is extremely important.

Never do:

GET /api/complaints/:id

and simply return the complaint.

For USER:

Check:

complaint.user_id === authenticatedUser.id

If false:

return 403 or 404.

For ADMIN:

allow access.

This must happen server-side.

---

# 40. ADMIN COMMENT AUTHORIZATION

Only ADMIN should be able to create administrative comments through the admin workflow.

Verify JWT + role before allowing:

POST /api/complaints/:id/comments

If USER access is intentionally allowed for future functionality, separate it clearly from admin comments.

Do not accidentally let any authenticated user impersonate an administrator.

---

# 41. AUDITABILITY

If the existing project already contains timeline/history functionality, preserve a lightweight version if practical.

At minimum, complaint details should make status/current updates understandable.

Do not introduce a huge audit framework just for the assignment.

---

# 42. RESPONSIVE DESIGN

Test:

Desktop
Tablet
Mobile

The following must remain usable:

* login
* registration
* dashboard
* complaint table
* complaint form
* complaint details
* admin dashboard

Tables should handle smaller screens gracefully.

---

# 43. README

Create a professional README.md.

Include:

## Project Overview

## Features

## Technology Stack

## Architecture

## Folder Structure

## Database Design

## Authentication

## Authorization

## API Documentation

## Setup Instructions

## Environment Variables

## Database Setup

## Sample Credentials

## Running Backend

## Running Frontend

## SQL Queries

## AI Prompt

## Screenshots

## AI/Vibe Coding Tools Used

Do not claim features that are not actually implemented.

---

# 44. GITHUB READINESS

Before finalizing:

Remove:

* node_modules
* .env
* unnecessary generated files
* temporary debug files
* console logs that reveal secrets
* unused experimental code

Add:

.gitignore

Make sure:

npm install

and the documented commands actually work.

---

# 45. TESTING CHECKLIST

Before declaring the project complete, manually test:

## Authentication

* register USER
* login USER
* invalid password
* logout
* refresh page
* protected route without token

## USER

* create complaint
* view complaint
* view complaint list
* filter complaints
* view another user's complaint directly by ID
* attempt admin route

The last two MUST be rejected.

## ADMIN

* login
* view all complaints
* filter
* search
* view details
* change status
* change priority
* add comment
* view statistics

## Database

Verify:

* foreign keys
* timestamps
* unique email
* complaint ownership
* comments relationships

## Edge cases

Test:

* missing title
* missing description
* invalid category
* invalid priority
* invalid status
* nonexistent complaint ID
* duplicate registration
* expired/invalid JWT
* unauthorized API access

---

# 46. NO FAKE FUNCTIONALITY

This is a strict requirement.

Never implement:

* button that does nothing
* fake statistics
* fake API responses
* hardcoded complaint lists
* hardcoded dashboard counts
* fake login
* frontend-only authorization
* mock database in final version

If a feature appears in the UI, it should work.

If it cannot be implemented correctly, remove it from the final UI rather than leaving a broken feature.

---

# 47. PRESERVE GOOD EXISTING DESIGN

The existing portal already contains useful UI and workflows.

Do not replace everything with generic templates.

Reuse:

* existing layout
* sidebar
* navbar
* cards
* forms
* complaint detail UI
* styling
* responsive components

where they are already good.

Improve consistency rather than unnecessarily redesigning everything.

---

# 48. DO NOT BREAK EXISTING FEATURES WITHOUT A REASON

Before modifying a component/API/model:

Understand what depends on it.

After modification:

Check all imports and routes.

Do not leave:

* broken imports
* dead routes
* references to deleted models
* inconsistent field names
* old MongoDB references
* old role checks
* old status checks

Perform a repository-wide search for old values after refactoring.

Examples:

Search for old role names.

Search for old status names.

Search for MongoDB/Mongoose imports.

Search for old complaint fields.

---

# 49. MIGRATION STRATEGY

Because this is an existing MongoDB-based project:

DO NOT blindly rewrite every frontend component.

Instead:

1. Understand current MongoDB models.
2. Map existing fields to relational tables.
3. Create MySQL schema.
4. Create database connection.
5. Implement relational models/repository.
6. Refactor controllers/services.
7. Preserve API response shapes where practical.
8. Update frontend only where response structures change.
9. Remove obsolete MongoDB dependencies after migration is verified.
10. Test every workflow.

The goal is a controlled migration, not a random rewrite.

---

# 50. FINAL PROJECT STRUCTURE

Aim for approximately:

complaint-management-portal/

frontend/
backend/
database/
schema.sql
queries.sql
ai-prompt/
complaint-analysis.md
screenshots/
README.md
.gitignore
.env.example

---

# 51. DEFINITION OF DONE

Do NOT tell me the project is complete merely because the code compiles.

The project is complete only when:

* frontend starts successfully
* backend starts successfully
* database connects
* registration works
* login works
* JWT works
* logout works
* USER routes are protected
* ADMIN routes are protected
* USER can create complaints
* USER sees only their complaints
* ADMIN sees all complaints
* filtering works
* status changes work
* priority changes work
* comments work
* statistics work
* complaint details work
* attachment handling works if retained
* validation works
* unauthorized access is rejected
* SQL schema works
* all five SQL queries work
* sample data works
* AI prompt document exists
* five AI examples exist
* README is complete
* no secrets are committed
* no major console/runtime errors exist

---

# 52. IMPORTANT DEVELOPMENT BEHAVIOR

Work incrementally.

After each major change:

1. Check imports.
2. Check compilation.
3. Check API routes.
4. Check database queries.
5. Check frontend integration.
6. Fix errors before moving on.

Do not make 100 unrelated changes at once.

If you encounter an existing feature that conflicts with the new architecture, explain internally why it needs to be changed and choose the smallest safe modification.

Do not generate duplicate files when an appropriate existing file already exists.

Do not create multiple versions of the same component.

Do not leave unused implementations behind.

---

# 53. FINAL QUALITY STANDARD

The final application should look like something a junior/full-stack developer could confidently present in a technical interview.

It should demonstrate:

* React fundamentals
* REST API design
* Express backend development
* relational database design
* SQL knowledge
* JWT authentication
* role-based authorization
* CRUD operations
* validation
* error handling
* clean project structure
* responsive UI
* basic analytical dashboard
* practical AI prompt design

The application does NOT need enterprise-level complexity.

It needs to be:

**correct, clean, understandable, functional, and explainable.**

---

# 54. MOST IMPORTANT INSTRUCTION

Do not optimize for the number of features.

Optimize for:

CORRECTNESS
+
RELIABILITY
+
SIMPLICITY
+
GOOD UX
+
CLEAN ARCHITECTURE
+
INTERVIEW EXPLAINABILITY

When choosing between a complicated implementation and a simpler implementation that fully satisfies the requirement, choose the simpler implementation.

Before finishing, perform a complete end-to-end audit against every requirement and fix anything missing.

Do not merely tell me what should be changed.

**Actually inspect the existing project, make the necessary changes, connect the frontend/backend/database properly, test the workflows, and leave the repository in a working state.**

