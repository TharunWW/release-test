# Coverage Summary — Task Manager (web_app-1), version 2

**Tool**: Jest (backend and frontend) · **Source**: `coverage-2/backend/coverage-summary.json` and `coverage-2/frontend/coverage-summary.json` from pipeline run 47797070095
**Generated**: 2026-12-07

| Unit | Line coverage | Covered / lines |
|---|---:|---:|
| Backend API | **89.15%** | 296 / 332 |
| Frontend Web App | **63.66%** | 177 / 278 |

## Backend API per-file coverage

| File | Lines | Covered | Miss | Coverage |
|---|---:|---:|---:|---:|
| `app.js` | 22 | 21 | 1 | 95.45% |
| `config/env.js` | 7 | 6 | 1 | 85.71% |
| `controllers/adminController.js` | 54 | 52 | 2 | 96.29% |
| `controllers/authController.js` | 45 | 42 | 3 | 93.33% |
| `controllers/feedbackController.js` | 27 | 27 | 0 | 100% |
| `controllers/taskController.js` | 59 | 53 | 6 | 89.83% |
| `dataAccess/feedbackDataAccess.js` | 6 | 6 | 0 | 100% |
| `dataAccess/taskDataAccess.js` | 15 | 2 | 13 | 13.33% ⚠️ |
| `dataAccess/userDataAccess.js` | 10 | 2 | 8 | 20% ⚠️ |
| `db/prismaClient.js` | 3 | 3 | 0 | 100% |
| `middleware/authMiddleware.js` | 11 | 11 | 0 | 100% |
| `middleware/errorHandler.js` | 6 | 5 | 1 | 83.33% |
| `middleware/roleMiddleware.js` | 4 | 4 | 0 | 100% |
| `routes/adminRoutes.js` | 12 | 12 | 0 | 100% |
| `routes/authRoutes.js` | 6 | 6 | 0 | 100% |
| `routes/feedbackRoutes.js` | 7 | 7 | 0 | 100% |
| `routes/healthRoutes.js` | 5 | 4 | 1 | 80% |
| `routes/taskRoutes.js` | 10 | 10 | 0 | 100% |
| `seed/adminSeeder.js` | 12 | 12 | 0 | 100% |
| `utils/passwordHasher.js` | 5 | 5 | 0 | 100% |
| `utils/tokenService.js` | 6 | 6 | 0 | 100% |
| **Total** | **332** | **296** | **36** | **89.15%** |

## Frontend Web App per-file coverage

| File | Lines | Covered | Miss | Coverage |
|---|---:|---:|---:|---:|
| `App.js` | 1 | 0 | 1 | 0% ⚠️ |
| `index.js` | 2 | 0 | 2 | 0% ⚠️ |
| `api/apiClient.js` | 33 | 25 | 8 | 75.75% ⚠️ |
| `components/admin/AllFeedbackList.js` | 9 | 0 | 9 | 0% ⚠️ |
| `components/admin/AllTasksList.js` | 4 | 0 | 4 | 0% ⚠️ |
| `components/admin/UserList.js` | 12 | 8 | 4 | 66.66% ⚠️ |
| `components/common/ConfirmDialog.js` | 2 | 2 | 0 | 100% |
| `components/common/EmptyState.js` | 1 | 1 | 0 | 100% |
| `components/common/ErrorBanner.js` | 2 | 2 | 0 | 100% |
| `components/common/Spinner.js` | 1 | 1 | 0 | 100% |
| `components/layout/NavBar.js` | 5 | 0 | 5 | 0% ⚠️ |
| `components/routing/ProtectedRoute.js` | 4 | 0 | 4 | 0% ⚠️ |
| `components/routing/RoleGuard.js` | 4 | 0 | 4 | 0% ⚠️ |
| `components/tasks/RatingControl.js` | 26 | 10 | 16 | 38.46% ⚠️ |
| `components/tasks/TaskForm.js` | 24 | 20 | 4 | 83.33% |
| `components/tasks/TaskItem.js` | 3 | 1 | 2 | 33.33% ⚠️ |
| `components/tasks/TaskList.js` | 4 | 4 | 0 | 100% |
| `context/AuthContext.js` | 37 | 32 | 5 | 86.48% |
| `pages/AdminPanelPage.js` | 33 | 21 | 12 | 63.63% ⚠️ |
| `pages/LoginPage.js` | 17 | 17 | 0 | 100% |
| `pages/RegisterPage.js` | 17 | 17 | 0 | 100% |
| `pages/TaskDashboardPage.js` | 37 | 16 | 21 | 43.24% ⚠️ |
| **Total** | **278** | **177** | **101** | **63.66%** |

## Coverage gaps

Uncovered line ranges are not listed. The committed files are Jest `json-summary` files, which give per-file totals only.

| File | Coverage | Notes |
|---|---:|---|
| `components/admin/AllFeedbackList.js` (new, v2) | 0% | The admin Feedback table is never rendered by any test. No `AllFeedbackList` test exists. |
| `components/tasks/RatingControl.js` (new, v2) | 38.46% | Only partly exercised, indirectly. No `RatingControl` test exists. Saving a rating and the revert on a failed save are not covered. |
| `components/admin/AllTasksList.js` | 0% | Admin task list, including the admin's rating control, is never rendered. |
| `pages/AdminPanelPage.js` | 63.63% | Only the Users and All Tasks data load is tested. The tab switching and the Feedback tab are not. |
| `pages/TaskDashboardPage.js` | 43.24% | Create, edit and delete flows are not covered. |
| `components/tasks/TaskItem.js` | 33.33% | Rating wiring is not covered. |
| `dataAccess/taskDataAccess.js` (backend) | 13.33% | Mocked at the controller layer. The real `myRating` batched query never ran in any test. |
| `dataAccess/userDataAccess.js` (backend) | 20% | Same, mocked at the controller layer. |
| `NavBar.js`, `ProtectedRoute.js`, `RoleGuard.js`, `App.js`, `index.js` | 0% | No tests for routing and layout. |

Backend integration tests mock the data access layer, so the Postgres service in the pipeline was used only for the schema sync. The unique key on `(taskId, userId)`, the cascade deletes and the `myRating` query were not exercised against a real database by any test.
