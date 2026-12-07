# Integration Test Instructions (Version 2) — Task Manager with Per-Task Feedback

## Purpose
Test the Backend API through real HTTP against a real Postgres database, and test the Frontend and Backend together. Version 2 adds the feedback flows.

---

## Part 1 — Backend API Integration Tests (Supertest + real test database)

### Setup
```bash
cd code/v2/backend
cp .env.example .env.test   # or reuse .env pointed at a disposable test database
export DATABASE_URL="postgresql://user:password@localhost:5432/task_manager_test?schema=public"
npm run prisma:generate
npm run prisma:migrate:dev   # must include the Feedback migration
```
Use a **disposable** database; these tests create and delete users, tasks and feedback.

### Run
```bash
npm test -- tests/integration   # or: npm test
```

### Scenario 1: Auth Flow (unchanged from version 1)
Register, login with a wrong password (401), login (200 plus token), duplicate email (409).

### Scenario 2: Task Ownership (unchanged from version 1)
A user cannot edit or delete another user's task (403). `GET /api/tasks` now also returns `myRating` (the caller's own rating, or `null`).

### Scenario 3: Admin and Zero-Admin Safeguard (updated)
Admin-only routes reject non-admins (403). The last admin cannot be demoted or deleted (400). Deleting a user cascades to their tasks.

### Scenario 4: Feedback (new, `feedback.integration.test.js`)
- `PUT /api/tasks/:taskId/feedback { rating: 4 }` as the task owner returns 200, and `GET` on the same path returns that rating.
- A second `PUT` with `{ rating: 2 }` updates the same entry (unique per task and user), with no duplicate row.
- Invalid ratings (`0`, `6`, `3.5`, `"4"`, missing) return 400.
- A non-existent task returns 404.
- A non-admin user rating another user's task returns 403; an admin rating any task returns 200.
- `GET /api/tasks` shows `myRating` for the rated task and `null` for the others.
- `GET /api/admin/feedback` as admin returns task title, user email, rating and dates, newest first. As a `"user"`-role token it returns 403.
- **Cascade**: deleting a task removes its feedback. Deleting a user removes the feedback they wrote and the feedback on their tasks. Check the admin list after each delete.

### Cleanup
```bash
npx prisma migrate reset --force   # ONLY against task_manager_test, never a real database
```

---

## Part 2 — Frontend and Backend Integration (manual smoke test)

### 1. Start Both Services
```bash
# Terminal 1
cd code/v2/backend && npm start       # :4000, seeds admin on first boot
# Terminal 2
cd code/v2/frontend && npm start      # :3000
```

### 2. Confirm Wiring
```bash
curl http://localhost:4000/health     # expect {"status":"ok"}
```
Open `http://localhost:3000`. Any CORS error in the console means `CORS_ORIGIN` does not match the frontend origin.

### 3. Primary Flow First (login, not just health)
Register a user, confirm the dashboard loads, log out, and log back in.

### 4. Real Reads and Writes per Entity
**Task**: create, edit and delete a task, and confirm each persists after a refresh.

**Feedback (new)**, as the user:
1. Create a task. It shows "Not rated yet".
2. Click the 4th star. The rating shows at once, and after a page refresh it still reads "Your rating: 4/5" (this proves the write persisted and `myRating` is read back).
3. Click the 2nd star. The rating updates to 2 and does not duplicate.
4. Stop the backend, click a star, and confirm the rating reverts with an inline error. Restart the backend.

**User and feedback**, as the seeded admin:
1. Open the Admin panel. Confirm there are three tabs: Users, All Tasks and Feedback.
2. Open Feedback. Confirm the user's rating appears with task, user, stars and date. It is read-only, with no filters and no delete.
3. In All Tasks, rate any task as admin and confirm it appears in Feedback.
4. Delete the test user. The confirmation text must mention that tasks and feedback are removed. Confirm the Users, All Tasks and Feedback lists all reload without that user's rows, and Feedback shows "No feedback yet" if nothing remains.
5. Delete a task that has feedback. Its feedback row disappears from the Feedback tab.

### 5. Zero-Admin Safeguard
Demoting or deleting the only admin shows an error (backend 400).

### Contract check (literal paths)
Confirm every frontend call resolves to a registered backend route: `PUT /api/tasks/:taskId/feedback`, `GET /api/tasks/:taskId/feedback`, `GET /api/admin/feedback`. In the browser network tab, none of these may return 404.

### Expected Results
No unhandled error banner, blank screen, or console CORS or network error. Ports line up, and the feedback API contract matches on both sides. The ORM relations for Feedback, User and Task have been exercised with real reads and writes.
