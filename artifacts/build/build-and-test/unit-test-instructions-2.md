# Unit Test Execution (Version 2) — Task Manager with Per-Task Feedback

## Backend API (`code/v2/backend/`)

### 1. Execute All Unit Tests
```bash
cd code/v2/backend
npm install   # if not already done
npm test
```
This runs `jest --runInBand`. `tests/setupEnv.js` supplies dummy env vars, so no `.env` file is needed for the mocked unit tests.

**Existing unit coverage (version 1, still run)**: `passwordHasher`, `tokenService`, `authMiddleware`, `roleMiddleware`, `adminSeeder`, and the `authController`, `taskController` and `adminController` rule branches with data access mocked. `taskController.test.js` and `adminController.test.js` were updated for the new caller-id argument to the data-access calls and for the admin feedback list.

**New unit coverage (version 2)**:
- `feedbackDataAccess.test.js`: `upsert`, `findByTaskAndUser` and `findAllWithDetails` (task title and user email, newest first)
- `feedbackController.test.js`: `PUT /api/tasks/:taskId/feedback` returns 400 for any rating that is not a whole number from 1 to 5, 404 for a missing task, and 403 when the caller neither owns the task nor is an admin. It saves the caller's rating otherwise. `GET` returns the caller's own feedback or `null`.
- `adminController.test.js`: the admin feedback list is read-only, and `listAllTasks` passes the caller id so `myRating` is filled in.

**Note**: the Supertest files (`auth`, `tasks`, `admin`, and the new `feedback.integration.test.js`) under `tests/` are integration tests. Plain `npm test` runs them together with the unit tests, so a reachable test database is needed for a full run. See `integration-test-instructions-2.md`.

### 2. Review Test Results
- **Expected**: all suites pass, 0 failures
- **Coverage**: `npx jest --coverage` prints a console summary and writes `coverage/lcov-report/index.html`

### 3. Fix Failing Tests
1. Read the failing assertion and file/line in the Jest output.
2. Check the rule it tests in `business-rules-2.md` (Backend API functional design). Feedback rules are BR-16 to BR-21.
3. Fix the implementation unless the test itself is factually wrong, then rerun.

---

## Frontend Web App (`code/v2/frontend/`)

### 1. Execute All Unit Tests
```bash
cd code/v2/frontend
npm install   # if not already done
npm test
```
This runs `react-scripts test --watchAll=false` (Jest + React Testing Library). `apiClient` is mocked, so no backend is needed.

**New and updated coverage (version 2)**:
- `RatingControl.test.js`: the "Not rated yet" state, an existing rating, a successful save through `PUT /api/tasks/:taskId/feedback { rating }`, and a failed save that reverts the rating and shows an inline error
- `AllFeedbackList.test.js`: the "No feedback yet" empty state, a populated row, and that the list has no edit or delete controls
- `AdminPanelPage.test.js`: the Users, All Tasks and Feedback tabs, and list reloads after a user delete
- `TaskDashboardPage.test.js`: reviewed, no change needed

### 2. Review Test Results
- **Expected**: all suites pass, 0 failures
- **Coverage**: `npm test -- --coverage --watchAll=false`

### 3. Fix Failing Tests
Check the failing assertion against `api-reference-2.md` (the backend API contract) and `frontend-components-2.md` (Frontend Web App functional design), fix whichever side is wrong, and rerun.
