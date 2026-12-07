# Application Components — Task Manager Web App (Version 2)

Architectural style: **Simple layered monolith per unit** (approved Q5=A) — Backend API is a layered REST API (2-layer: routes/controllers → data-access, approved Q1=B), Frontend Web App is a component-based SPA using React Context (approved Q3=A). Version 2 adds the per-task feedback feature (marked **[v2]**) without changing this style.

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
- **[v2]** Include the caller's own rating (`myRating`, or null) on each task returned by list
**Interfaces**: `POST /api/tasks`, `GET /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`

### 3. AdminController
**Purpose**: Handles admin-only management requests.
**Responsibilities**:
- Restricted to requests passing `RoleMiddleware` (role === admin)
- List all users, list all tasks (with owner info), change a user's role, delete a user (cascading their tasks and feedback)
- **[v2]** List all feedback (read-only): task, user, rating, date
- Call `UserDataAccess`, `TaskDataAccess` and `FeedbackDataAccess` directly for persistence
**Interfaces**: `GET /api/admin/users`, `GET /api/admin/tasks`, `PATCH /api/admin/users/:id/role`, `DELETE /api/admin/users/:id`, **[v2]** `GET /api/admin/feedback`

### 4. FeedbackController **[v2]**
**Purpose**: Handles a user's own feedback (star rating) on individual tasks.
**Responsibilities**:
- Validate that the rating is an integer from 1 to 5
- Authorize: a regular user may rate only tasks they own; an admin may rate any task (any task the caller can view)
- Upsert the caller's single feedback entry for a task (resubmitting edits it)
- Return the caller's own feedback for a task
- Return 404 if the task does not exist, and 403 if the task is not viewable by the caller
- Call `TaskDataAccess` (existence/ownership) and `FeedbackDataAccess` (persistence) directly
**Interfaces**: `PUT /api/tasks/:taskId/feedback`, `GET /api/tasks/:taskId/feedback`

### 5. AuthMiddleware
**Purpose**: Verifies the JWT on protected requests and attaches the authenticated user (id, role) to `req.user`.
**Responsibilities**: Reject missing/invalid/expired tokens with 401.

### 6. RoleMiddleware
**Purpose**: Gates admin-only routes.
**Responsibilities**: Reject non-admin authenticated users with 403.

### 7. PasswordHasher
**Purpose**: Hash and verify passwords using bcrypt.
**Responsibilities**: Never allow plaintext password storage or comparison.

### 8. TokenService
**Purpose**: Issue and verify JWTs containing `{ userId, role }`.

### 9. UserDataAccess
**Purpose**: Prisma-based data access module for the `User` model (approved Q2=A).
**Responsibilities**: CRUD for users; cascading delete of a user's tasks and (v2) feedback when the user is deleted (Prisma relation `onDelete: Cascade`).

### 10. TaskDataAccess
**Purpose**: Prisma-based data access module for the `Task` model.
**Responsibilities**: CRUD for tasks, always scoped by `ownerId` for non-admin queries; unscoped for admin "all tasks" queries. **[v2]** Deleting a task cascades its feedback; the owner's own-rating (`myRating`) can be joined into list queries.

### 11. FeedbackDataAccess **[v2]**
**Purpose**: Prisma-based data access module for the new `Feedback` model.
**Responsibilities**: Upsert on the unique (`taskId`, `userId`) pair; find a user's feedback for a task; find a user's feedback across a set of tasks; list all feedback joined with task title and user email for the admin view.

### 12. AdminSeeder
**Purpose**: One-time startup routine that seeds the `admin@test.com` Admin account if it does not already exist.
**Responsibilities**: Idempotent; initial password handling per `specs-2.md` §5 (Release-time secret).

---

## Unit 2: Frontend Web App (`code/frontend/`)

### 1. AuthContext
**Purpose**: React Context (approved Q3=A) holding the current auth token, user id, and role; exposes `login`, `register`, `logout`.
**Responsibilities**: Persist token, attach it to outgoing API calls, expose `isAuthenticated`/`role`.

### 2. ApiClient
**Purpose**: Thin wrapper around the Backend API, reading `REACT_APP_API_BASE_URL` from env.
**Responsibilities**: Attach the auth token header, centralize error handling (401 → logout). **[v2]** Used for the feedback endpoints as well; no change to its contract.

### 3. LoginPage / RegisterPage
**Purpose**: Forms for US-01/US-02.

### 4. TaskDashboardPage
**Purpose**: User's own-task view (US-03–US-06) and **[v2]** own-feedback view/edit (US-11, US-12).
**Responsibilities**: Fetch and render own tasks (with `myRating`) via `ApiClient`, host `TaskForm` and `TaskList`.

### 5. TaskList / TaskItem / TaskForm
**Purpose**: Presentational + form components for listing, creating, and editing tasks.
**Responsibilities**: Empty state; confirm before delete (US-06). **[v2]** `TaskItem` hosts a `RatingControl`.

### 6. RatingControl **[v2]**
**Purpose**: Reusable 1–5 star input and display for a single task.
**Responsibilities**: Show the caller's current rating (or "not rated"), let the user select/change a rating, call `PUT /api/tasks/:taskId/feedback`, show saved/error state.

### 7. AdminPanelPage
**Purpose**: Admin-only view (US-07–US-10, **[v2]** US-13).
**Responsibilities**: Only rendered when `AuthContext.role === 'admin'`; hosts `UserList`, `AllTasksList` (admin can rate any task via `RatingControl`), and **[v2]** `AllFeedbackList`.

### 8. AllFeedbackList **[v2]**
**Purpose**: Read-only admin table of all feedback: task, user, rating, date.
**Responsibilities**: Fetch `GET /api/admin/feedback`; empty state when no feedback; no filters, no delete.

### 9. ProtectedRoute / RoleGuard
**Purpose**: Route-level guards (unchanged).
