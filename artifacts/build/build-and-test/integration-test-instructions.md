# Integration Test Instructions — Task Manager

## Purpose
Test interactions **within** the Backend API (real HTTP requests through Express, with a
real Postgres database) and **between** the Frontend and Backend units, to confirm the two
halves actually work together — not just that each passes its own mocked unit tests.

---

## Part 1 — Backend API Integration Tests (Supertest + real test database)

### Setup
```bash
cd code/backend
cp .env.example .env.test   # or reuse .env, pointed at a disposable test database
```
Set `DATABASE_URL` in the test environment to a **disposable** Postgres database (never the
same database used for manual local exploration, since these tests create/delete users and
tasks):
```bash
# Example: a dedicated test DB
export DATABASE_URL="postgresql://user:password@localhost:5432/task_manager_test?schema=public"
npm run prisma:migrate:dev
```

### Run the Integration Suite
```bash
npm test -- tests/integration   # or: npm test (runs everything under tests/, incl. these)
```

### Scenario 1: Auth Flow (`tests/integration/auth.*`)
- **Description**: register → login → receive a JWT whose role claim matches BR-07
- **Test Steps**: `POST /api/auth/register` with a fresh email → expect `201`; repeat same
  email → expect `409` (BR-01); `POST /api/auth/login` with wrong password → expect `401`
  (BR-03/BR-04); correct password → expect `200` + token
- **Expected Results**: token decodes with a 1-hour expiry and the correct lowercase role

### Scenario 2: Task Ownership (`tests/integration/task*`)
- **Description**: a user can only read/edit/delete their **own** tasks (BR-08, BR-09)
- **Test Steps**: create two users, each creates a task, user A attempts
  `PUT /api/tasks/:id` / `DELETE /api/tasks/:id` on user B's task
- **Expected Results**: `403` for cross-user access, `200`/`204` for same-owner access

### Scenario 3: Admin & Zero-Admin Safeguard (`tests/integration/admin*`)
- **Description**: admin-only routes reject non-admins, and the last remaining admin can
  never be demoted or deleted (BR-10 through BR-14)
- **Test Steps**: attempt `GET /api/admin/users` as a `"user"`-role token → expect `403`;
  as the seeded admin, demote/delete every other admin down to one, then attempt to
  demote/delete that last one → expect `400` on both; delete a user with tasks → confirm
  cascade-delete removed their tasks too (BR-13/BR-14)
- **Expected Results**: all safeguards hold; no orphaned tasks remain after a user delete

### Cleanup
```bash
# Drop and recreate the test schema if you want a clean slate next run
npx prisma migrate reset --force   # ⚠️ only ever against task_manager_test, never a real DB
```

---

## Part 2 — Frontend ↔ Backend Integration (manual smoke test)

This is the whole-application check — confirming the two independently-built units actually
connect, which neither unit's own test suite can verify alone.

### 1. Start Both Services
```bash
# Terminal 1
cd code/backend && npm start          # listens on :4000, seeds admin on first boot

# Terminal 2
cd code/frontend && npm start         # dev server on :3000
```

### 2. Confirm Wiring (before testing any feature)
```bash
curl http://localhost:4000/health
# Expect: {"status":"ok"}
```
Then open `http://localhost:3000` in a browser — if the backend's `CORS_ORIGIN` doesn't
match this exact origin, every API call from the page will fail in the browser console with
a CORS error even though both processes are "up."

### 3. Exercise the Primary Flow First (register/login — not just the health check)
In the browser:
1. Go to the Register page → create a new user account
2. Confirm redirect/login succeeds and the dashboard loads (empty state shown — no tasks yet)
3. Log out, log back in with the same credentials → confirm login succeeds

### 4. Exercise Real Reads and Writes on Every Major Entity
**Task entity** (as the user just created):
- Create a task (title + description) → appears in the list immediately
- Edit the task → change persists after a page refresh
- Delete the task → list returns to the empty state

**User entity** (as the seeded Admin — `admin@test.com` / the password set per
`ADMIN_SEED_PASSWORD`):
1. Log in as the admin
2. Open the Admin panel → confirm the just-created user appears in the Users tab
3. Change that user's role to `admin`, confirm it reflects immediately, then change it back
4. Switch to the All Tasks tab → confirm any task created above appears, annotated with its
   owner's email
5. Delete the test user via the Admin panel → confirm their tasks are gone too
   (cascade-delete, BR-13/BR-14) and they disappear from the Users list

### 5. Confirm the Zero-Admin Safeguard End-to-End
Attempt to demote or delete the admin account itself while it's the only admin in the system
→ the Admin panel must show an error (backend returns `400`), not silently succeed.

### Expected Results
Every step above completes without an unhandled error banner, a blank/broken screen, or a
browser console CORS/network error. This confirms: ports line up, CORS is configured
correctly, the frontend's assumed API contract matches the backend's real one, and both
units' ORM/data layers actually work under real traffic (not just mocks).
