# Business Logic Model — Backend API Unit (Version 2)

Technology-agnostic business logic covering authentication (US-01, US-02), task management scoped to owner (US-03–US-06), admin management (US-07–US-10) and **per-task feedback (US-11–US-13, new in v2)**. Builds on the approved components/methods in Application Design v2 (`AuthController`, `TaskController`, `FeedbackController`, `AdminController`, `AuthMiddleware`, `RoleMiddleware`, `PasswordHasher`, `TokenService`, `UserDataAccess`, `TaskDataAccess`, `FeedbackDataAccess`, `AdminSeeder`).

Decisions carried in from the approved Functional Design plan:
- Q1 = Minimal password validation (non-empty only)
- Q2 = Auth tokens expire after 1 hour
- Q3 = Block role changes that would leave zero admins
- Q4 = title ≤ 100 chars, description ≤ 1000 chars
- **[v2]** Feedback = integer rating 1–5 only, one entry per (task, user), editable by resubmitting, admin list read-only (`specs-2.md`)

---

## 1. Registration Flow (US-01)

**Trigger**: `POST /api/auth/register` → `AuthController.register`

**Logic**:
1. Validate request shape: `email` and `password` both present and non-empty strings (Q1).
2. Validate `email` is a syntactically valid email address (basic format check).
3. Call `UserDataAccess.findByEmail(email)`.
   - If a user already exists with this email → reject with `409 Conflict` ("Email already registered").
4. Call `PasswordHasher.hash(password)`. The plaintext password is never persisted or logged.
5. Call `UserDataAccess.create({ email, passwordHash, role: 'user' })`.
   - Role is **always** `'user'` — any `role` in the request body is ignored. No path lets self-registration create an Admin.
6. Call `TokenService.issue(user.id, user.role)` (1 hour expiry).
7. Respond `201 { token, user: { id, email, role: 'user' } }`.

**Failure paths**: missing/empty email or password → `400`; invalid email format → `400`; duplicate email → `409`.

---

## 2. Login Flow (US-02)

**Trigger**: `POST /api/auth/login` → `AuthController.login`

**Logic**:
1. Validate `email` and `password` present and non-empty.
2. `UserDataAccess.findByEmail(email)`. No user → **generic** `401` ("Invalid email or password").
3. `PasswordHasher.verify(password, user.passwordHash)`. Failure → the **same generic** `401`.
4. `TokenService.issue(user.id, user.role)` (1 hour).
5. Respond `200 { token, user: { id, email, role } }`.

**Seeded Admin note**: `admin@test.com` logs in through this exact flow; no special-cased path.

---

## 3. Auth/Role Enforcement (cross-cutting, all protected routes)

**`AuthMiddleware.verifyToken`** (every route except register/login):
1. Read `Authorization: Bearer <token>`. Missing → `401`.
2. `TokenService.verify(token)`. Expired or invalid → `401`.
3. Attach `req.user = { id: decoded.userId, role: decoded.role }` and `next()`.

**`RoleMiddleware.requireAdmin`** (all `/api/admin/*` routes, after `AuthMiddleware`):
1. `req.user.role !== 'admin'` → `403`. Else `next()`.

Role is read from the **token claim**, not re-fetched per request; a role change takes effect on the user's next login (BR-07). This also applies to feedback authorization (§6).

---

## 4. Task CRUD — Owner-Scoped (US-03–US-06)

All task endpoints require `AuthMiddleware`.

### 4.1 Create Task (US-03)
`POST /api/tasks` → `TaskController.createTask`
1. Validate `title`: required, non-empty after trimming, ≤ 100 chars.
2. Validate `description` (if provided): ≤ 1000 chars.
3. `TaskDataAccess.create({ title, description, ownerId: req.user.id })`.
4. Respond `201 { task }`. Validation failure → `400`.

### 4.2 List My Tasks (US-04) — **[v2: includes `myRating`]**
`GET /api/tasks` → `TaskController.listTasks`
1. Call `TaskDataAccess.findAllByOwner(req.user.id, req.user.id)` — always scoped to the caller's own id, regardless of role.
2. Each task in the result carries `myRating`: the **caller's own** rating for that task (integer 1–5) or `null` if the caller has not rated it.
3. Respond `200 { tasks: [{ id, title, description, myRating }] }` — empty array (not an error) when none.

### 4.3 Edit Task (US-05)
`PUT /api/tasks/:id` → `TaskController.updateTask`
1. `TaskDataAccess.findById(id)`; not found → `404`.
2. `task.ownerId !== req.user.id` → `403` (including Admin).
3. Validate provided `title`/`description` as in create; empty title → `400`.
4. `TaskDataAccess.update(id, { title?, description? })`.
5. Respond `200 { task }`. Existing feedback on the task is **unaffected** by edits.

### 4.4 Delete Task (US-06) — **[v2: cascades feedback]**
`DELETE /api/tasks/:id` → `TaskController.deleteTask`
1. `TaskDataAccess.findById(id)`; not found → `404`.
2. `task.ownerId !== req.user.id` → `403`.
3. `TaskDataAccess.deleteById(id)` — the task's feedback entries (from all users) are deleted in the same operation (database cascade, BR-19).
4. Respond `204`.

Delete confirmation remains a frontend-only concern.

---

## 5. Admin Management (US-07–US-10, US-13)

All routes under `/api/admin/*` require `AuthMiddleware` + `RoleMiddleware.requireAdmin`.

### 5.1 View All Users (US-07)
`GET /api/admin/users` → `AdminController.listUsers`
1. `UserDataAccess.findAll()`.
2. Respond `200 { users: [{ id, email, role }] }` — never password hashes.

### 5.2 View All Tasks (US-08) — **[v2: includes `myRating`]**
`GET /api/admin/tasks` → `AdminController.listAllTasks`
1. `TaskDataAccess.findAllWithOwner(req.user.id)` — unscoped, joined with owner email; `myRating` is the **admin's own** rating of each task (or `null`).
2. Respond `200 { tasks: [{ id, title, description, ownerId, ownerEmail, myRating }] }`.

### 5.3 Change User Role (US-09)
`PATCH /api/admin/users/:id/role` → `AdminController.changeUserRole`
1. Validate `role` is exactly `'user'` or `'admin'` → else `400`.
2. `UserDataAccess.findById(id)` — not found → `404`.
3. **Zero-admin safeguard (Q3)**: if this would demote the last remaining Admin (including self) → `400` ("Cannot remove the last remaining Admin").
4. Otherwise `UserDataAccess.updateRole(id, role)`.
5. Respond `200 { user }` (no password hash). Existing feedback by that user is unaffected.

### 5.4 Delete User (US-10) — **[v2: cascades feedback]**
`DELETE /api/admin/users/:id` → `AdminController.deleteUser`
1. `UserDataAccess.findById(id)` — not found → `404`.
2. Last-remaining-Admin safeguard (BR-12) → `400` ("Cannot delete the last remaining Admin").
3. `UserDataAccess.deleteById(id)` — cascades **(a)** all tasks the user owns, **(b)** all feedback on those tasks (from any user, via the task cascade), and **(c)** all feedback the user submitted on other users' tasks (BR-19).
4. Respond `204`.

### 5.5 View All Feedback (US-13) — **[v2, new]**
`GET /api/admin/feedback` → `AdminController.listAllFeedback`
1. `FeedbackDataAccess.findAllWithDetails()` — all feedback entries joined with task title and submitting user's email, ordered newest first (by `updatedAt` descending).
2. Respond `200 { feedback: [{ id, taskId, taskTitle, userId, userEmail, rating, createdAt, updatedAt }] }`.
3. Empty system → `200 { feedback: [] }` (not an error) so the frontend can show its empty state.
4. Read-only: no endpoint exists to edit or delete feedback via the admin path. No filters or pagination (`specs-2.md`).

---

## 6. Task Feedback (US-11, US-12) — **[v2, new]**

Both endpoints require `AuthMiddleware` (any authenticated role). Authorization rule shared by both (BR-17): the caller may act on a task if they **own** it, or their token role is `'admin'`.

### 6.1 Submit or Edit My Feedback (US-11, US-12)
`PUT /api/tasks/:taskId/feedback` → `FeedbackController.submitFeedback`
1. Validate `rating`: must be present and be an **integer** between 1 and 5 inclusive. Strings (e.g. `"4"`), decimals (`3.5`), `0`, `6`, `null` or missing → `400` ("Rating must be a whole number from 1 to 5"). Validation runs first, before any lookup.
2. `TaskDataAccess.findById(taskId)`; not found → `404`.
3. Authorization: if `task.ownerId !== req.user.id` **and** `req.user.role !== 'admin'` → `403`.
4. `FeedbackDataAccess.upsert({ taskId, userId: req.user.id, rating })`:
   - No existing entry for (task, user) → create one.
   - Existing entry → overwrite `rating` and refresh `updatedAt` (this is the "edit" in US-12; there is no separate edit endpoint). `createdAt` is preserved. Resubmitting the same rating is a harmless no-op success.
5. Respond `200 { feedback: { taskId, rating, updatedAt } }`.
- `userId` is always `req.user.id`; a client-supplied user id is ignored. A user can therefore only ever create/modify **their own** entry.

### 6.2 Get My Feedback for a Task (US-12)
`GET /api/tasks/:taskId/feedback` → `FeedbackController.getMyFeedback`
1. `TaskDataAccess.findById(taskId)`; not found → `404`.
2. Authorization as in 6.1 step 3 → `403`.
3. `FeedbackDataAccess.findByTaskAndUser(taskId, req.user.id)`.
4. Respond `200 { feedback: { taskId, rating, updatedAt } }` or `200 { feedback: null }` when the caller has not rated this task. Only the caller's own entry is ever returned — never another user's.

---

## 7. Seeded Admin Account (spec §5)

`AdminSeeder.seedAdminIfMissing()` runs once at startup:
1. `UserDataAccess.findByEmail('admin@test.com')`.
2. If found → do nothing (idempotent).
3. If not found → hash a temporary password and `UserDataAccess.create({ email: 'admin@test.com', passwordHash, role: 'admin' })`.
4. The password mechanism is a Release-phase decision; the account authenticates through the ordinary Login Flow (§2).

---

## 8. Cross-Cutting Error Response Shape

```
{ "error": { "message": "<human-readable message>" } }
```

HTTP status codes: `400` (validation), `401` (auth failure), `403` (authorization/ownership failure), `404` (not found), `409` (conflict — duplicate email).
