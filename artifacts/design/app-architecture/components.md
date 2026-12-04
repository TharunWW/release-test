# Application Components — Task Manager Web App

Architectural style: **Simple layered monolith per unit** (approved Q5=A) — Backend API is a layered REST API (2-layer: routes/controllers → data-access, approved Q1=B), Frontend Web App is a component-based SPA using React Context (approved Q3=A).

---

## Unit 1: Backend API (`code/backend/`)

### 1. AuthController
**Purpose**: Handles registration and login HTTP requests.
**Responsibilities**:
- Validate registration/login request payloads (email format, required fields)
- Delegate password hashing/verification to `PasswordHasher`
- Delegate token issuance to `TokenService`
- Call `UserDataAccess` directly for persistence (no separate service layer, per Q1=B)
**Interfaces**: `POST /api/auth/register`, `POST /api/auth/login`

### 2. TaskController
**Purpose**: Handles CRUD requests for the authenticated user's own tasks.
**Responsibilities**:
- Enforce that every operation is scoped to `req.user.id` (ownership check)
- Validate task input (title required, description optional)
- Call `TaskDataAccess` directly for persistence
**Interfaces**: `POST /api/tasks`, `GET /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`

### 3. AdminController
**Purpose**: Handles admin-only management requests.
**Responsibilities**:
- Restricted to requests passing `RoleMiddleware` (role === admin)
- List all users, list all tasks (with owner info), change a user's role, delete a user (cascading their tasks)
- Call `UserDataAccess` and `TaskDataAccess` directly for persistence
**Interfaces**: `GET /api/admin/users`, `GET /api/admin/tasks`, `PATCH /api/admin/users/:id/role`, `DELETE /api/admin/users/:id`

### 4. AuthMiddleware
**Purpose**: Verifies the JWT on protected requests and attaches the authenticated user (id, role) to `req.user`.
**Responsibilities**: Reject missing/invalid/expired tokens with 401.

### 5. RoleMiddleware
**Purpose**: Gates admin-only routes.
**Responsibilities**: Reject non-admin authenticated users with 403.

### 6. PasswordHasher
**Purpose**: Hash and verify passwords using bcrypt.
**Responsibilities**: Never allow plaintext password storage or comparison.

### 7. TokenService
**Purpose**: Issue and verify JWTs containing `{ userId, role }`.

### 8. UserDataAccess
**Purpose**: Prisma-based data access module for the `User` model (approved Q2=A — lightweight ORM).
**Responsibilities**: CRUD for users; cascading delete of a user's tasks when the user is deleted (via Prisma relation `onDelete: Cascade` or explicit transaction).

### 9. TaskDataAccess
**Purpose**: Prisma-based data access module for the `Task` model.
**Responsibilities**: CRUD for tasks, always scoped by `ownerId` for non-admin queries; unscoped for admin "all tasks" queries.

### 10. AdminSeeder
**Purpose**: One-time startup routine that seeds the `admin@test.com` Admin account if it does not already exist.
**Responsibilities**: Idempotent (checks existence before inserting); initial password handling finalized at Release per `specs.md` §5.

---

## Unit 2: Frontend Web App (`code/frontend/`)

### 1. AuthContext
**Purpose**: React Context (approved Q3=A) holding the current auth token, user id, and role; exposes `login`, `register`, `logout` actions.
**Responsibilities**: Persist token (e.g. `localStorage`), attach it to outgoing API calls, expose `isAuthenticated`/`role` to the component tree.

### 2. ApiClient
**Purpose**: Thin wrapper (axios or fetch) around the Backend API, reading `REACT_APP_API_BASE_URL` from env.
**Responsibilities**: Attach the auth token header, centralize error handling (401 → logout, surface other errors to callers).

### 3. LoginPage / RegisterPage
**Purpose**: Forms for US-01/US-02 (Register, Login).
**Responsibilities**: Client-side validation, call `AuthContext.login`/`register`, redirect to dashboard on success, show inline errors on failure.

### 4. TaskDashboardPage
**Purpose**: User's own-task view (US-03–US-06).
**Responsibilities**: Fetch and render own tasks via `ApiClient`, host `TaskForm` and `TaskList`.

### 5. TaskList / TaskItem / TaskForm
**Purpose**: Presentational + form components for listing, creating, and editing tasks.
**Responsibilities**: Render empty state when no tasks; confirm before delete (US-06).

### 6. AdminPanelPage
**Purpose**: Admin-only view (US-07–US-10).
**Responsibilities**: Only reachable/rendered when `AuthContext.role === 'admin'`; hosts `UserList` (view/role-change/delete) and `AllTasksList` (view all tasks with owner).

### 7. ProtectedRoute / RoleGuard
**Purpose**: Route-level guards.
**Responsibilities**: Redirect unauthenticated users to login; redirect non-admin users away from `/admin`.
