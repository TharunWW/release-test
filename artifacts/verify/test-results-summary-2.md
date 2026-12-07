# Test Results Summary — Task Manager (web_app-1), version 2

**Overall**: ✅ ALL TESTS THAT RAN PASSED (104 / 104). Two planned frontend suites did not run: they are not in the code tree (see "Not run").
**Pipeline run**: 47797070095 · **Branch**: aidlc/web_app-1 · **Generated**: 2026-12-07
**Source**: `test-results-2.xml` (merged from the backend and frontend Jest runs)

## Totals by suite

### Backend API (`code/v2/backend`, Jest)

| Suite | Tests | Passed | Failed | Skipped | Duration |
|---|---:|---:|---:|---:|---:|
| adminController | 12 | 12 | 0 | 0 | 0.491 s |
| taskController | 12 | 12 | 0 | 0 | 0.089 s |
| authController | 7 | 7 | 0 | 0 | 0.168 s |
| feedbackController | 14 | 14 | 0 | 0 | 0.073 s |
| Feedback API (integration) | 8 | 8 | 0 | 0 | 0.333 s |
| Admin API (integration) | 6 | 6 | 0 | 0 | 0.113 s |
| Auth API (integration) | 4 | 4 | 0 | 0 | 0.406 s |
| feedbackDataAccess | 3 | 3 | 0 | 0 | 0.025 s |
| Tasks API (integration) | 4 | 4 | 0 | 0 | 0.106 s |
| authMiddleware | 3 | 3 | 0 | 0 | 0.047 s |
| adminSeeder | 2 | 2 | 0 | 0 | 0.043 s |
| tokenService | 5 | 5 | 0 | 0 | 0.034 s |
| passwordHasher | 4 | 4 | 0 | 0 | 0.458 s |
| roleMiddleware | 2 | 2 | 0 | 0 | 0.022 s |
| **Total** | **86** | **86** | 0 | 0 | |

### Frontend Web App (`code/v2/frontend`, Jest / React Testing Library)

| Suite | Tests | Passed | Failed | Skipped | Duration |
|---|---:|---:|---:|---:|---:|
| AuthContext | 2 | 2 | 0 | 0 | 1.63 s |
| UserList | 3 | 3 | 0 | 0 | 0.537 s |
| RegisterPage | 2 | 2 | 0 | 0 | 2.344 s |
| LoginPage | 2 | 2 | 0 | 0 | 2.373 s |
| AdminPanelPage | 1 | 1 | 0 | 0 | 0.418 s |
| apiClient | 3 | 3 | 0 | 0 | 0.155 s |
| TaskForm | 3 | 3 | 0 | 0 | 0.597 s |
| TaskDashboardPage | 2 | 2 | 0 | 0 | 0.386 s |
| **Total** | **18** | **18** | 0 | 0 | |

**Grand total: 104 tests, 104 passed, 0 failed, 0 skipped.**

## Failed tests

None.

## Not run

- `RatingControl.test.js` and `AllFeedbackList.test.js` do not exist in `code/v2/frontend/src/__tests__/`. They appear in no suite in the results. Build reported writing them, but the committed tree does not contain them. Verify may not author tests, so they were not added.
- `AdminPanelPage` ran 1 test. The Build summary said it was extended to cover the All Tasks and Feedback tabs, and no such test appears in the results.

## All tests

### Backend

| Test | Suite | Result | Time (s) |
|---|---|---|---:|
| listUsers returns users without password hashes | adminController | ✅ Pass | 0.002 |
| listAllTasks returns all tasks joined with owner email, passing the caller id for myRating | adminController | ✅ Pass | 0.001 |
| listAllFeedback returns all feedback entries (US-13) | adminController | ✅ Pass | 0.001 |
| listAllFeedback returns an empty list when there is no feedback | adminController | ✅ Pass | 0.001 |
| listAllFeedback forwards data access errors to next | adminController | ✅ Pass | 0 |
| changeUserRole rejects invalid role value with 400 (BR-14) | adminController | ✅ Pass | 0.001 |
| changeUserRole returns 404 when target user not found | adminController | ✅ Pass | 0 |
| changeUserRole blocks demoting the last remaining admin, including self (BR-12) | adminController | ✅ Pass | 0 |
| changeUserRole allows demoting an admin when another admin remains | adminController | ✅ Pass | 0.001 |
| deleteUser returns 404 when target user not found | adminController | ✅ Pass | 0 |
| deleteUser blocks deleting the last remaining admin (BR-12) | adminController | ✅ Pass | 0 |
| deleteUser deletes a non-admin user and returns 204 (cascades tasks and feedback, BR-13) | adminController | ✅ Pass | 0.001 |
| createTask rejects empty title with 400 (BR-09) | taskController | ✅ Pass | 0.001 |
| createTask rejects title over 100 chars with 400 (BR-09) | taskController | ✅ Pass | 0 |
| createTask rejects description over 1000 chars with 400 (BR-09) | taskController | ✅ Pass | 0 |
| createTask creates task scoped to req.user.id and returns 201 | taskController | ✅ Pass | 0 |
| listTasks returns only the caller's own tasks, empty array if none (US-04) | taskController | ✅ Pass | 0.001 |
| listTasks passes the caller id so tasks include myRating (US-12) | taskController | ✅ Pass | 0 |
| updateTask returns 404 when task does not exist | taskController | ✅ Pass | 0.001 |
| updateTask returns 403 when caller does not own the task (BR-08) | taskController | ✅ Pass | 0 |
| updateTask rejects empty title on edit with 400 (US-05) | taskController | ✅ Pass | 0 |
| updateTask updates and returns 200 when owned and valid | taskController | ✅ Pass | 0.001 |
| deleteTask returns 403 when caller does not own the task (BR-08) | taskController | ✅ Pass | 0 |
| deleteTask deletes and returns 204 when owned | taskController | ✅ Pass | 0 |
| register rejects missing email/password with 400 | authController | ✅ Pass | 0.001 |
| register rejects invalid email format with 400 | authController | ✅ Pass | 0.001 |
| register rejects duplicate email with 409 (BR-01) | authController | ✅ Pass | 0 |
| register creates user with role=user and returns 201 + token (BR-03, BR-05) | authController | ✅ Pass | 0.001 |
| login rejects unknown email with generic 401 (BR-04) | authController | ✅ Pass | 0.001 |
| login rejects wrong password with the identical generic 401 (BR-04) | authController | ✅ Pass | 0 |
| login returns 200 + token on success | authController | ✅ Pass | 0.001 |
| submitFeedback rejects invalid rating 0 with 400 (BR-18) | feedbackController | ✅ Pass | 0.001 |
| submitFeedback rejects invalid rating 6 with 400 (BR-18) | feedbackController | ✅ Pass | 0 |
| submitFeedback rejects invalid rating 3.5 with 400 (BR-18) | feedbackController | ✅ Pass | 0 |
| submitFeedback rejects invalid rating "4" with 400 (BR-18) | feedbackController | ✅ Pass | 0.001 |
| submitFeedback rejects invalid rating null with 400 (BR-18) | feedbackController | ✅ Pass | 0 |
| submitFeedback rejects invalid rating undefined with 400 (BR-18) | feedbackController | ✅ Pass | 0 |
| submitFeedback returns 404 when the task does not exist | feedbackController | ✅ Pass | 0.001 |
| submitFeedback returns 403 when a non-admin does not own the task | feedbackController | ✅ Pass | 0 |
| submitFeedback upserts the caller rating when they own the task | feedbackController | ✅ Pass | 0 |
| submitFeedback allows an admin to rate any task | feedbackController | ✅ Pass | 0 |
| getMyFeedback returns 404 when the task does not exist | feedbackController | ✅ Pass | 0 |
| getMyFeedback returns 403 for a non-owner non-admin | feedbackController | ✅ Pass | 0.005 |
| getMyFeedback returns null when the caller has not rated | feedbackController | ✅ Pass | 0 |
| getMyFeedback returns the caller feedback when present | feedbackController | ✅ Pass | 0.001 |
| PUT rejects unauthenticated calls with 401 | Feedback API (integration) | ✅ Pass | 0.034 |
| PUT saves the caller rating for their own task | Feedback API (integration) | ✅ Pass | 0.014 |
| PUT rejects an out-of-range rating with 400 | Feedback API (integration) | ✅ Pass | 0.005 |
| PUT returns 403 on another user's task for a non-admin | Feedback API (integration) | ✅ Pass | 0.004 |
| PUT returns 404 for a missing task | Feedback API (integration) | ✅ Pass | 0.008 |
| GET returns the caller own feedback, or null | Feedback API (integration) | ✅ Pass | 0.005 |
| GET /api/admin/feedback returns 403 for a non-admin | Feedback API (integration) | ✅ Pass | 0.003 |
| GET /api/admin/feedback returns the list for an admin | Feedback API (integration) | ✅ Pass | 0.004 |
| rejects a non-admin caller with 403 (BR-11) | Admin API (integration) | ✅ Pass | 0.006 |
| rejects an unauthenticated caller with 401 | Admin API (integration) | ✅ Pass | 0.006 |
| GET /api/admin/users returns all users for an admin caller | Admin API (integration) | ✅ Pass | 0.004 |
| GET /api/admin/tasks returns all tasks for an admin caller | Admin API (integration) | ✅ Pass | 0.003 |
| PATCH /api/admin/users/:id/role blocks demoting the last admin (BR-12) | Admin API (integration) | ✅ Pass | 0.006 |
| DELETE /api/admin/users/:id cascades and returns 204 for a non-admin target | Admin API (integration) | ✅ Pass | 0.003 |
| POST /api/auth/register creates a user and returns a token | Auth API (integration) | ✅ Pass | 0.07 |
| POST /api/auth/register rejects a duplicate email with 409 | Auth API (integration) | ✅ Pass | 0.003 |
| POST /api/auth/login returns a token on valid credentials | Auth API (integration) | ✅ Pass | 0.128 |
| POST /api/auth/login returns identical 401 for unknown email and wrong password (BR-04) | Auth API (integration) | ✅ Pass | 0.134 |
| upsert keys on the (taskId, userId) pair (BR-17) | feedbackDataAccess | ✅ Pass | 0.001 |
| findByTaskAndUser returns null when no entry exists | feedbackDataAccess | ✅ Pass | 0.001 |
| findAllWithDetails flattens task title and user email, newest first (US-13) | feedbackDataAccess | ✅ Pass | 0 |
| rejects requests without a token with 401 | Tasks API (integration) | ✅ Pass | 0.01 |
| GET /api/tasks returns only the caller's own tasks | Tasks API (integration) | ✅ Pass | 0.012 |
| PUT /api/tasks/:id returns 403 when the caller does not own the task (BR-08) | Tasks API (integration) | ✅ Pass | 0.009 |
| DELETE /api/tasks/:id succeeds for the owner | Tasks API (integration) | ✅ Pass | 0.005 |
| returns 401 when Authorization header is missing | authMiddleware | ✅ Pass | 0.006 |
| returns 401 when token is invalid/expired | authMiddleware | ✅ Pass | 0.001 |
| attaches req.user and calls next on valid token | authMiddleware | ✅ Pass | 0 |
| does nothing if the admin account already exists | adminSeeder | ✅ Pass | 0 |
| creates the admin account with role=admin when missing | adminSeeder | ✅ Pass | 0.001 |
| issues a 1-hour token | tokenService | ✅ Pass | 0.001 |
| issues a token that verifies back to the same userId and role | tokenService | ✅ Pass | 0.002 |
| throws when verifying a malformed token | tokenService | ✅ Pass | 0.005 |
| throws when verifying a token signed with a different secret | tokenService | ✅ Pass | 0.002 |
| throws when verifying an already-expired token | tokenService | ✅ Pass | 0.002 |
| hashes a password to a value different from the plaintext | passwordHasher | ✅ Pass | 0.063 |
| verifies a correct password against its own hash | passwordHasher | ✅ Pass | 0.124 |
| rejects an incorrect password against a hash | passwordHasher | ✅ Pass | 0.122 |
| produces different hashes for the same password on repeated calls (salted) | passwordHasher | ✅ Pass | 0.123 |
| returns 403 when caller role is not admin (BR-11) | roleMiddleware | ✅ Pass | 0.001 |
| calls next when caller is admin | roleMiddleware | ✅ Pass | 0 |

### Frontend

| Test | Suite | Result | Time (s) |
|---|---|---|---:|
| starts unauthenticated when no user is stored | AuthContext | ✅ Pass | 0.036 |
| stores the user and exposes role after a successful login | AuthContext | ✅ Pass | 0.107 |
| renders every user with their role selector (US-07) | UserList | ✅ Pass | 0.034 |
| calls onChangeRole when a role is changed (US-09) | UserList | ✅ Pass | 0.107 |
| opens a confirmation dialog before deleting a user (US-10) | UserList | ✅ Pass | 0.071 |
| shows the duplicate-email error from the backend (BR-01) | RegisterPage | ✅ Pass | 0.444 |
| submits credentials to the register endpoint | RegisterPage | ✅ Pass | 0.255 |
| shows the generic error message on invalid credentials (BR-04) | LoginPage | ✅ Pass | 0.493 |
| submits credentials to the login endpoint | LoginPage | ✅ Pass | 0.251 |
| loads and displays all users (US-07) and all tasks (US-08) | AdminPanelPage | ✅ Pass | 0.029 |
| attaches the Authorization header when a token is stored | apiClient | ✅ Pass | 0.001 |
| throws a normalized error with the backend message on failure | apiClient | ✅ Pass | 0.011 |
| returns null for 204 No Content responses | apiClient | ✅ Pass | 0.001 |
| rejects an empty title (required field) | TaskForm | ✅ Pass | 0.059 |
| submits trimmed title and description | TaskForm | ✅ Pass | 0.27 |
| pre-fills fields when editing an existing task | TaskForm | ✅ Pass | 0.013 |
| shows the designed empty state when the user has no tasks (US-04) | TaskDashboardPage | ✅ Pass | 0.024 |
| renders the user's own tasks | TaskDashboardPage | ✅ Pass | 0.022 |

## Compile / build gates

| Gate | Command | Result |
|---|---|---|
| Backend syntax check | `find src -name "*.js" -exec node --check {} \;` | ✅ Pass |
| Backend Prisma client | `npm run prisma:generate` | ✅ Pass |
| Backend schema sync (creates `Feedback` table) | `npx prisma db push --accept-data-loss` | ✅ Pass |
| Frontend production build | `npm run build` | ✅ Pass |

## Fixes applied

None. No code or test files were changed in Verify.
