# Code Generation Plan — Backend API

## Unit Context

**Unit**: Backend API (Node.js/Express/SQLite service) — `code/backend/`

**Responsibility**: Owns all business logic, data persistence, authentication, and authorization. Exposes a REST API consumed by the Frontend Web App (per `app-architecture/app-architecture.md` and `component-dependency.md`).

**Functional Requirements implemented** (no User Stories stage ran; FR references per `inception/units/unit-of-work-story-map.md`): FR-1 … FR-17 (backend side), NFR-1, NFR-2, NFR-3, NFR-4 (server-side half).

**Dependencies**: None on the Frontend Web App (Backend never calls Frontend). The Backend API's REST contract (routes, methods, request/response shapes) must be finalized in this unit before the Frontend Web App unit implements its calls against it — per `unit-of-work-dependency.md`.

**Interfaces/contracts exposed** (exact paths the Frontend Web App will call):
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/users`, `POST /api/users`, `PUT /api/users/:id`, `PATCH /api/users/:id/deactivate`
- `POST /api/leave-requests`, `GET /api/leave-requests`, `PATCH /api/leave-requests/:id/approve`, `PATCH /api/leave-requests/:id/reject`

**Database entities owned**: `User`, `LeaveRequest` (SQLite, schema per `functional-design/domain-entities.md`).

**Service boundaries**: `AuthService`, `UserManagementService`, `LeaveRequestService` — each backed by its own repository, orchestrated per `app-architecture/services.md` and elaborated in `functional-design/business-logic-model.md` and `business-rules.md`.

**Tech choices for this plan** (consistent with `specs.md` §5 and NFR-1…NFR-3):
- `express` (HTTP framework), `better-sqlite3` (synchronous SQLite driver — avoids callback/transaction complexity for this Simple-scope app), `bcryptjs` (pure-JS password hashing, no native build step), `jsonwebtoken` (JWT), `cors`, `dotenv`.
- `jest` + `supertest` for unit/route tests.
- `crypto.randomUUID()` (Node built-in) for entity ids — no extra UUID dependency needed.

---

## Step 1: Foundation — Project Structure, Database, Repositories

- [x] `code/backend/package.json` — dependencies/devDependencies above, `npm start`/`npm run dev`/`npm test` scripts, Jest config inline
- [x] `code/backend/.env.example` — `PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN=24h`, `DB_PATH`, `CORS_ORIGIN`
- [x] `code/backend/.gitignore` — `node_modules/`, `.env`, `*.sqlite`, `coverage/`
- [x] `code/backend/src/config/db.js` — opens/creates the SQLite file at `DB_PATH` via `better-sqlite3`, exports the db handle
- [x] `code/backend/src/db/migrate.js` — creates `users` and `leave_requests` tables (DDL matching `functional-design/domain-entities.md`) if they don't exist; called on server startup
- [x] `code/backend/src/dto/mappers.js` — `toUserDTO(row)` (strips `password_hash`), `toLeaveRequestDTO(row)`
- [x] `code/backend/src/utils/validators.js` — email format, password length (BR-U2), required-field, date format/ordering (BR-L1, BR-L2) helpers
- [x] `code/backend/src/repositories/userRepository.js` — `findByEmail`, `findById`, `insert`, `update`, `findAll`, `countAll` (per `component-methods.md`)
- [x] `code/backend/src/repositories/leaveRequestRepository.js` — `insert`, `findByEmployeeId`, `findAll`, `findById`, `update`
- [x] `code/backend/tests/repositories/userRepository.test.js` — unit tests against an in-memory/temp SQLite db
- [x] `code/backend/tests/repositories/leaveRequestRepository.test.js` — unit tests against an in-memory/temp SQLite db

## Step 2: Business Logic, API Routes, Middleware

- [x] `code/backend/src/errors/AppError.js` — typed error class `{ code, status, message }`
- [x] `code/backend/src/middleware/errorHandler.js` — converts thrown `AppError` (or unexpected errors → `INTERNAL_ERROR`/500) into the `{ error: { code, message } }` envelope
- [x] `code/backend/src/middleware/auth.js` — `verifyToken` (BR-T1, Process 3), `requireRole([...])` (BR-R1)
- [x] `code/backend/src/services/authService.js` — `register` (BR-U1 first-user-becomes-Admin, BR-U2, BR-U3), `login` (BR-R3), per `business-logic-model.md` Processes 1–2
- [x] `code/backend/src/services/userManagementService.js` — `listUsers`, `createUser` (BR-U2, BR-U3, BR-U4), `updateUser`, `deactivateUser` (BR-U5)
- [x] `code/backend/src/services/leaveRequestService.js` — `createLeaveRequest` (BR-L1, BR-L2, BR-L3, BR-L4), `listMyLeaveRequests` (BR-R2), `listAllLeaveRequests`, `approveLeaveRequest`/`rejectLeaveRequest` (BR-L5, BR-L6)
- [x] `code/backend/src/routes/authRoutes.js` — `POST /register`, `POST /login`, `GET /me`
- [x] `code/backend/src/routes/userRoutes.js` — all routes gated `verifyToken` + `requireRole(['Admin'])`
- [x] `code/backend/src/routes/leaveRequestRoutes.js` — create/list gated to any authenticated role; approve/reject + list-all gated `requireRole(['Manager','Admin'])`
- [x] `code/backend/src/app.js` — Express app: `cors({ origin: CORS_ORIGIN })`, `express.json()`, mounts `/api/auth`, `/api/users`, `/api/leave-requests`, mounts `errorHandler` last
- [x] `code/backend/src/server.js` — runs `migrate.js`, starts `app.listen(PORT)`
- [x] `code/backend/tests/services/authService.test.js`
- [x] `code/backend/tests/services/userManagementService.test.js`
- [x] `code/backend/tests/services/leaveRequestService.test.js`
- [x] `code/backend/tests/middleware/auth.test.js`
- [x] `code/backend/tests/routes/authRoutes.test.js` — supertest against `app.js` (first-user-becomes-Admin covered here)
- [x] `code/backend/tests/routes/userRoutes.test.js` — supertest, role-gating covered
- [x] `code/backend/tests/routes/leaveRequestRoutes.test.js` — supertest, full lifecycle (submit → approve/reject) covered

## Step 3: Documentation and Deployment

- [x] `code/backend/README.md` — setup, run, env vars, API endpoint summary with example requests/responses
- [x] `artifacts/build/backend-api/docs/api-documentation.md` — full endpoint reference (method, path, auth/role requirement, request/response shape, error codes) for the Frontend Web App unit to build against

---

## File to User Story Map

| File path | Functional Requirements |
|---|---|
| code/backend/package.json | FR-1 … FR-17; NFR-1, NFR-2, NFR-3 |
| code/backend/.env.example | NFR-2, NFR-3 |
| code/backend/.gitignore | NFR-1 |
| code/backend/src/config/db.js | NFR-3 — The application should run locally with a single SQLite database file requiring no external DB server setup |
| code/backend/src/db/migrate.js | NFR-3 — The application should run locally with a single SQLite database file requiring no external DB server setup |
| code/backend/src/dto/mappers.js | FR-5 — Admin can view a list of all users; FR-12 — Employee can view list/status of their own leave requests |
| code/backend/src/utils/validators.js | NFR-4 — Basic input validation on both frontend and backend |
| code/backend/src/repositories/userRepository.js | FR-2 — First registered user automatically becomes Admin; FR-5 — Admin can view a list of all users; FR-6 — Admin can create new user accounts; FR-7 — Admin can edit a user's details and change their role; FR-8 — Admin can deactivate a user account |
| code/backend/src/repositories/leaveRequestRepository.js | FR-10 — Employee can submit a leave request; FR-12 — Employee can view list/status of their own leave requests; FR-14 — Manager can view all leave requests; FR-15 — Manager can approve or reject any Pending request |
| code/backend/tests/repositories/userRepository.test.js | FR-2; FR-5; FR-6; FR-7; FR-8 |
| code/backend/tests/repositories/leaveRequestRepository.test.js | FR-10; FR-12; FR-14; FR-15 |
| code/backend/src/errors/AppError.js | NFR-4 — Basic input validation on both frontend and backend |
| code/backend/src/middleware/errorHandler.js | NFR-4 — Basic input validation on both frontend and backend |
| code/backend/src/middleware/auth.js | FR-4 — Only authenticated users can access the application; routes are protected based on role; NFR-2 — Sessions/requests must be authenticated using a standard mechanism with role-based authorization checks |
| code/backend/src/services/authService.js | FR-1 — User registration and login; FR-2 — First registered user automatically becomes Admin; FR-3 — Subsequent users default to Employee role unless changed by Admin; FR-9 — Deactivated users cannot log in; NFR-1 — Passwords must be securely hashed |
| code/backend/src/services/userManagementService.js | FR-5 — Admin can view a list of all users; FR-6 — Admin can create new user accounts; FR-7 — Admin can edit a user's details and change their role; FR-8 — Admin can deactivate a user account; FR-9 — Deactivated users cannot log in, but their historical leave records remain visible |
| code/backend/src/services/leaveRequestService.js | FR-10 — Employee can submit a leave request; FR-11 — Leave tracked as single generic type; FR-12 — Employee can view list/status of their own leave requests; FR-13 — Employee cannot edit/delete a submitted request; FR-14 — Manager can view all leave requests; FR-15 — Manager can approve or reject any Pending request; FR-16 — Manager can optionally add a comment; FR-17 — Approved/Rejected requests become read-only |
| code/backend/src/routes/authRoutes.js | FR-1; FR-2; FR-3; FR-4 |
| code/backend/src/routes/userRoutes.js | FR-5; FR-6; FR-7; FR-8; FR-4 — role-based route protection (Admin-only) |
| code/backend/src/routes/leaveRequestRoutes.js | FR-10; FR-12; FR-13; FR-14; FR-15; FR-16; FR-17; FR-4 — role-based route protection |
| code/backend/src/app.js | FR-4 — route protection wiring; NFR-5 (CORS enablement supporting the frontend) |
| code/backend/src/server.js | NFR-3 — The application should run locally with a single SQLite database file |
| code/backend/tests/services/authService.test.js | FR-1; FR-2; FR-3; FR-9 |
| code/backend/tests/services/userManagementService.test.js | FR-5; FR-6; FR-7; FR-8; FR-9 |
| code/backend/tests/services/leaveRequestService.test.js | FR-10; FR-11; FR-12; FR-13; FR-14; FR-15; FR-16; FR-17 |
| code/backend/tests/middleware/auth.test.js | FR-4; NFR-2 |
| code/backend/tests/routes/authRoutes.test.js | FR-1; FR-2; FR-3; FR-4 |
| code/backend/tests/routes/userRoutes.test.js | FR-5; FR-6; FR-7; FR-8; FR-4 |
| code/backend/tests/routes/leaveRequestRoutes.test.js | FR-10; FR-12; FR-13; FR-14; FR-15; FR-16; FR-17 |
| code/backend/README.md | FR-1 … FR-17 (setup/run instructions) |

**Self-check**: 27 planned `code/` files in Steps 1–3 == 27 rows above (excluding the one `artifacts/build/...` documentation row, which is not a `code/` file).

**Status**: ✅ All steps complete — all 27 code files and the supporting documentation file generated.
