# Code Generation Plan — Backend API Unit

**Unit**: Backend API (`code/backend/`)
**Stories covered**: US-01 through US-10 (backend side of every story, per `unit-of-work-story-map.md`)
**Dependencies**: None (Backend API has no dependency on the Frontend unit — built first)

**Technology** (per approved Application Design / Infrastructure Design):
- Node.js + Express, plain JavaScript (CommonJS)
- Prisma ORM over PostgreSQL
- `bcrypt` for password hashing, `jsonwebtoken` for JWT (1-hour expiry)
- `cors` for CORS, `dotenv` for env loading
- Testing: Jest (unit tests with mocked Prisma client) + Supertest (in-process HTTP integration tests against the Express app, with the data-access layer mocked — real-database integration is exercised later by Verify's CI, per the Build and Test instructions)

**Source inputs used**: `app-architecture.md`, `components.md`, `component-methods.md`, `component-dependency.md`, `services.md`, `business-logic-model.md`, `business-rules.md`, `domain-entities.md`, `infrastructure-design.md` + `deployment-architecture.md` (Backend API unit), `specs.md`.

---

## Step 1: Foundation — project structure, Prisma schema, config, auth utilities

- [x] `code/backend/package.json` — dependencies (express, @prisma/client, prisma, bcrypt, jsonwebtoken, cors, dotenv), devDependencies (jest, supertest), scripts (`start`, `dev`, `test`, `prisma:generate`, `prisma:migrate`)
- [x] `code/backend/.env.example` — documents `DATABASE_URL`, `JWT_SECRET`, `PORT`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, `CORS_ORIGIN` (per `infrastructure-design.md` §4)
- [x] `code/backend/.gitignore` — `node_modules/`, `.env`, `/generated`, etc.
- [x] `code/backend/prisma/schema.prisma` — `User` and `Task` models per `domain-entities.md` (role enum, unique case-insensitive-handled email, `Task.ownerId` FK with `onDelete: Cascade`)
- [x] `code/backend/src/config/env.js` — loads and validates required env vars, exports typed config object
- [x] `code/backend/src/db/prismaClient.js` — single shared `PrismaClient` instance (singleton)
- [x] `code/backend/src/utils/passwordHasher.js` — `hash(plainPassword)`, `verify(plainPassword, hash)` (BR-05, BR-02)
- [x] `code/backend/src/utils/tokenService.js` — `issue(userId, role)`, `verify(token)`, 1-hour expiry (BR-06, BR-07)
- [x] `code/backend/tests/setupEnv.js` — Jest setup file providing default test env vars (discovered during generation; added to the File to User Story Map)
- [x] `code/backend/tests/unit/passwordHasher.test.js`
- [x] `code/backend/tests/unit/tokenService.test.js`

## Step 2: Business logic & API — middleware, data access, controllers, routes, admin seeder, app bootstrap

- [ ] `code/backend/src/dataAccess/userDataAccess.js` — `create`, `findByEmail` (case-insensitive, BR-01), `findById`, `findAll`, `updateRole`, `deleteById` (cascades via schema)
- [ ] `code/backend/src/dataAccess/taskDataAccess.js` — `create`, `findAllByOwner`, `findAllWithOwner`, `findById`, `update`, `deleteById`
- [ ] `code/backend/src/middleware/authMiddleware.js` — `verifyToken` (BR-06/BR-07 enforcement)
- [ ] `code/backend/src/middleware/roleMiddleware.js` — `requireAdmin` (BR-11)
- [ ] `code/backend/src/middleware/errorHandler.js` — consistent `{ error: { message } }` shape (business-logic-model.md §7)
- [ ] `code/backend/src/controllers/authController.js` — `register`, `login` (BR-01–BR-05)
- [ ] `code/backend/src/controllers/taskController.js` — `createTask`, `listTasks`, `updateTask`, `deleteTask` (BR-08, BR-09)
- [ ] `code/backend/src/controllers/adminController.js` — `listUsers`, `listAllTasks`, `changeUserRole`, `deleteUser` (BR-10–BR-14, zero-admin safeguard)
- [ ] `code/backend/src/routes/authRoutes.js` — `POST /api/auth/register`, `POST /api/auth/login`
- [ ] `code/backend/src/routes/taskRoutes.js` — `POST|GET /api/tasks`, `PUT|DELETE /api/tasks/:id` (auth-protected)
- [ ] `code/backend/src/routes/adminRoutes.js` — `GET /api/admin/users`, `GET /api/admin/tasks`, `PATCH /api/admin/users/:id/role`, `DELETE /api/admin/users/:id` (auth + admin-protected)
- [ ] `code/backend/src/routes/healthRoutes.js` — `GET /health` → `200 OK` (infrastructure-design.md §6)
- [ ] `code/backend/src/seed/adminSeeder.js` — `seedAdminIfMissing()` (BR-15)
- [ ] `code/backend/src/app.js` — Express app assembly: CORS, JSON body parsing, mounts all routers, error handler
- [ ] `code/backend/src/index.js` — server bootstrap: runs `seedAdminIfMissing()`, then `app.listen(PORT)`
- [ ] `code/backend/tests/unit/authController.test.js`
- [ ] `code/backend/tests/unit/taskController.test.js`
- [ ] `code/backend/tests/unit/adminController.test.js`
- [ ] `code/backend/tests/unit/authMiddleware.test.js`
- [ ] `code/backend/tests/unit/roleMiddleware.test.js`
- [ ] `code/backend/tests/unit/adminSeeder.test.js`
- [ ] `code/backend/tests/integration/auth.integration.test.js` — Supertest against `app.js`, dataAccess mocked
- [ ] `code/backend/tests/integration/tasks.integration.test.js` — Supertest, ownership rules exercised
- [ ] `code/backend/tests/integration/admin.integration.test.js` — Supertest, role-gate + zero-admin safeguard exercised

## Step 3: Documentation

- [ ] `code/backend/README.md` — setup, env vars, scripts, API endpoint summary, note on Prisma migrations
- [ ] `code/README.md` — monorepo-level overview linking to `code/backend/README.md` and `code/frontend/README.md`
- [ ] `artifacts/build/backend-api/docs/api-reference.md` — documentation summary of all endpoints (request/response shapes, status codes)

---

## File to User Story Map

| File path | User stories |
|-----------|--------------|
| code/backend/package.json | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/.env.example | US-01: Register; US-02: Login; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/.gitignore | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/prisma/schema.prisma | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/config/env.js | US-01: Register; US-02: Login; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/db/prismaClient.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/utils/passwordHasher.js | US-01: Register; US-02: Login |
| code/backend/src/utils/tokenService.js | US-02: Login |
| code/backend/tests/setupEnv.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/tests/unit/passwordHasher.test.js | US-01: Register; US-02: Login |
| code/backend/tests/unit/tokenService.test.js | US-02: Login |
| code/backend/src/dataAccess/userDataAccess.js | US-01: Register; US-02: Login; US-07: View All Users; US-09: Change User Role; US-10: Delete User |
| code/backend/src/dataAccess/taskDataAccess.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-08: View All Tasks |
| code/backend/src/middleware/authMiddleware.js | US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/middleware/roleMiddleware.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/middleware/errorHandler.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/controllers/authController.js | US-01: Register; US-02: Login |
| code/backend/src/controllers/taskController.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task |
| code/backend/src/controllers/adminController.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/routes/authRoutes.js | US-01: Register; US-02: Login |
| code/backend/src/routes/taskRoutes.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task |
| code/backend/src/routes/adminRoutes.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/routes/healthRoutes.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/seed/adminSeeder.js | US-02: Login |
| code/backend/src/app.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/src/index.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/tests/unit/authController.test.js | US-01: Register; US-02: Login |
| code/backend/tests/unit/taskController.test.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task |
| code/backend/tests/unit/adminController.test.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/tests/unit/authMiddleware.test.js | US-02: Login |
| code/backend/tests/unit/roleMiddleware.test.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/tests/unit/adminSeeder.test.js | US-02: Login |
| code/backend/tests/integration/auth.integration.test.js | US-01: Register; US-02: Login |
| code/backend/tests/integration/tasks.integration.test.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task |
| code/backend/tests/integration/admin.integration.test.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/backend/README.md | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/README.md | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| artifacts/build/backend-api/docs/api-reference.md | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |

**Self-check**: 34 planned `code/`+docs files above == 34 rows in this map (33 original + 1 discovered: `tests/setupEnv.js`). ✅
