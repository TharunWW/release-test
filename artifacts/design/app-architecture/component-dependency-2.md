# Component Dependency — Task Manager Web App (Version 2)

Communication style: **direct synchronous function calls between layers** (approved Q4=A) — no event-emitter/pub-sub. No shared code between units; they communicate only over REST/JSON (per `unit-of-work-dependency-2.md`). Version 2 additions are marked **[v2]**.

## Backend API — internal dependency matrix

| Component | Depends on |
|---|---|
| `AuthController` | `PasswordHasher`, `TokenService`, `UserDataAccess` |
| `TaskController` | `TaskDataAccess` |
| `FeedbackController` **[v2]** | `TaskDataAccess`, `FeedbackDataAccess` |
| `AdminController` | `UserDataAccess`, `TaskDataAccess`, `FeedbackDataAccess` **[v2]** |
| `AuthMiddleware` | `TokenService` |
| `RoleMiddleware` | (reads `req.user.role` attached by `AuthMiddleware`) |
| `AdminSeeder` | `PasswordHasher`, `UserDataAccess` |
| `UserDataAccess` | Prisma client / PostgreSQL |
| `TaskDataAccess` | Prisma client / PostgreSQL |
| `FeedbackDataAccess` **[v2]** | Prisma client / PostgreSQL |

**Request flow (submit or edit feedback) [v2]**:
```
HTTP PUT /api/tasks/:taskId/feedback  { rating }
  -> AuthMiddleware.verifyToken (attaches req.user)
  -> FeedbackController.submitFeedback
       -> validate rating (integer 1-5)
       -> TaskDataAccess.findById(taskId)   [404 if missing]
       -> ownership/admin check             [403 if not viewable]
       -> FeedbackDataAccess.upsert({ taskId, userId, rating })
  -> 200 { feedback }
```

**Request flow (admin list all feedback) [v2]**:
```
HTTP GET /api/admin/feedback
  -> AuthMiddleware.verifyToken
  -> RoleMiddleware.requireAdmin
  -> AdminController.listAllFeedback
       -> FeedbackDataAccess.findAllWithDetails()
  -> 200 { feedback: [...] }
```

**Request flow (admin delete user)**:
```
HTTP DELETE /api/admin/users/:id
  -> AuthMiddleware.verifyToken
  -> RoleMiddleware.requireAdmin
  -> AdminController.deleteUser
       -> UserDataAccess.deleteById(id)   [DB cascades Task and Feedback records]
  -> 204 response
```

Deleting a task (`DELETE /api/tasks/:id`) likewise cascades that task's `Feedback` at the DB layer.

## Frontend Web App — internal dependency matrix

| Component | Depends on |
|---|---|
| `LoginPage` / `RegisterPage` | `AuthContext` |
| `TaskDashboardPage`, `TaskList`, `TaskForm` | `AuthContext`, `ApiClient` |
| `TaskItem` | `RatingControl` **[v2]** |
| `RatingControl` **[v2]** | `ApiClient` |
| `AdminPanelPage`, `UserList`, `AllTasksList` | `AuthContext`, `ApiClient` |
| `AllTasksList` | `RatingControl` **[v2]** (admin rates any task) |
| `AllFeedbackList` **[v2]** | `ApiClient` |
| `ProtectedRoute` / `RoleGuard` | `AuthContext` |
| `AuthContext` | `ApiClient` |
| `ApiClient` | `REACT_APP_API_BASE_URL` (env) → Backend API over HTTP |

**Data flow (rate a task) [v2]**:
```
User clicks star N in RatingControl
  -> ApiClient.put('/api/tasks/:taskId/feedback', { rating: N })
  -> Backend upserts the user's feedback
  -> RatingControl shows saved rating N
```

## Cross-unit dependency

```
Frontend Web App  --REST/JSON over HTTP-->  Backend API
(no shared code; configurable base URL via env var)
```

- **[v2]** New cross-unit contract paths (frontend call sites must match backend routes literally):
  - `PUT /api/tasks/:taskId/feedback`
  - `GET /api/tasks/:taskId/feedback`
  - `GET /api/admin/feedback`
  - `GET /api/tasks` and `GET /api/admin/tasks` now include `myRating`
- Backend API has no dependency on the Frontend Web App and can be built/tested/deployed independently.
- The frontend's `ApiClient` is the sole integration point with the backend.
