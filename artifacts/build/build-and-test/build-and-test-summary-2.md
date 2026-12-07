# Build and Test Summary (Version 2) — Task Manager with Per-Task Feedback

Version 2 adds the per-task star rating (1–5), the `Feedback` table, `myRating` on task lists, and the admin Feedback view. Code is in `code/v2/`.

## Build Status

| Unit | Build Tool | Command | Artifact |
|---|---|---|---|
| Backend API (`code/v2/backend/`) | Node.js (interpreted) | `npm install`, `npm run prisma:generate`, `npm run prisma:migrate:dev` (applies the Feedback migration), `node --check` sweep | none (`npm start`) |
| Frontend Web App (`code/v2/frontend/`) | react-scripts (webpack) | `npm run build` | `code/v2/frontend/build/` static bundle |

Nothing has been executed in Build. Running these commands and recording results is Verify's job.

## Test Execution Summary (to be filled in by Verify)

### Unit Tests
- **Backend**: version 1 suites, plus new `feedbackDataAccess.test.js` and `feedbackController.test.js`. `taskController` and `adminController` tests were updated. See `unit-test-instructions-2.md`.
- **Frontend**: version 1 suites, plus new `RatingControl.test.js` and `AllFeedbackList.test.js`. `AdminPanelPage.test.js` was extended. See `unit-test-instructions-2.md`.
- **Status**: Pending (run in Verify)

### Integration Tests
- **Backend (Supertest, real DB)**: auth, ownership and admin safeguards, plus the new feedback scenario: validation (400/404/403), upsert without duplicates, `myRating` in task lists, the admin list, and cascade deletes. `tasks.integration.test.js` was updated for the new data-access signature.
- **Frontend and Backend (manual smoke test)**: login first, then task CRUD, rating create/update/revert-on-failure, the admin Feedback tab, and cascade deletes through the UI. It also includes a literal-path contract check for the three feedback routes.
- **Status**: Pending (run in Verify)

### Performance Tests
- Lightweight `autocannon` smoke on login, task list, admin all-tasks, admin feedback list and rating submit. Targets: p95 < 300ms, 0% errors.
- **Status**: Pending (run in Verify)

### Additional Tests
- **Contract**: covered by the literal-path check in the integration instructions. The frontend calls `PUT` and `GET /api/tasks/:taskId/feedback` and `GET /api/admin/feedback`, which the backend registers at those paths.
- **Security**: N/A beyond the authorization rules already tested (ownership, admin-only list, rating validation).
- **E2E**: covered by the manual smoke flow.
- **Visual self-check**: not performed in Build, because no screen was rendered. It is left to Verify for `RatingControl`, `AllFeedbackList` and the admin tabs.

## Local Dev Wiring (confirmed by reading both units' code and env defaults)

| | Backend | Frontend |
|---|---|---|
| Default port | `4000` | `3000` |
| Points at the other via | `CORS_ORIGIN=http://localhost:3000` | `REACT_APP_API_BASE_URL=http://localhost:4000` |
| Proxy needed? | No | No |

## Deployment Ordering Note
Apply the Feedback migration and deploy the backend before publishing the version 2 frontend.

## Overall Status
- **Build**: Ready, not yet executed
- **All Tests**: Not yet executed
- **Ready for Verification**: Yes

## Next Steps
Proceed to Verify to run the builds and the unit, integration and performance suites in CI.
