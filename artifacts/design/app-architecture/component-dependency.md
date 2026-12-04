# Component Dependency — Task Manager Web App

Communication style: **direct synchronous function calls between layers** (approved Q4=A) — no event-emitter/pub-sub pattern. No shared code between units; the two units communicate only over REST/JSON (per `unit-of-work-dependency.md`).

## Backend API — internal dependency matrix

| Component | Depends on |
|---|---|
| `AuthController` | `PasswordHasher`, `TokenService`, `UserDataAccess` |
| `TaskController` | `TaskDataAccess` |
| `AdminController` | `UserDataAccess`, `TaskDataAccess` |
| `AuthMiddleware` | `TokenService` |
| `RoleMiddleware` | (reads `req.user.role` attached by `AuthMiddleware`) |
| `AdminSeeder` | `PasswordHasher`, `UserDataAccess` |
| `UserDataAccess` | Prisma client / PostgreSQL |
| `TaskDataAccess` | Prisma client / PostgreSQL |

**Request flow (example — create task)**:
```
HTTP POST /api/tasks
  -> AuthMiddleware.verifyToken (attaches req.user)
  -> TaskController.createTask
       -> TaskDataAccess.create({ title, description, ownerId: req.user.id })
  -> 201 response
```

**Request flow (example — admin delete user)**:
```
HTTP DELETE /api/admin/users/:id
  -> AuthMiddleware.verifyToken
  -> RoleMiddleware.requireAdmin
  -> AdminController.deleteUser
       -> UserDataAccess.deleteById(id)   [cascades owned Task records at the DB layer]
  -> 204 response
```

## Frontend Web App — internal dependency matrix

| Component | Depends on |
|---|---|
| `LoginPage` / `RegisterPage` | `AuthContext` |
| `TaskDashboardPage`, `TaskList`, `TaskForm` | `AuthContext` (for token/user), `ApiClient` |
| `AdminPanelPage`, `UserList`, `AllTasksList` | `AuthContext`, `ApiClient` |
| `ProtectedRoute` / `RoleGuard` | `AuthContext` |
| `AuthContext` | `ApiClient` |
| `ApiClient` | `REACT_APP_API_BASE_URL` (env) → Backend API over HTTP |

**Data flow (example — load task dashboard)**:
```
TaskDashboardPage mounts
  -> ApiClient.get('/api/tasks')  [AuthContext token attached as Authorization header]
  -> Backend API returns owned tasks
  -> TaskList renders tasks (or empty state)
```

## Cross-unit dependency (restated from `unit-of-work-dependency.md`)

```
Frontend Web App  --REST/JSON over HTTP-->  Backend API
(no shared code; configurable base URL via env var)
```

- Backend API has no dependency on the Frontend Web App and can be built/tested/deployed independently.
- Frontend Web App's `ApiClient` is the sole integration point with the Backend API; all cross-unit communication flows through it.
