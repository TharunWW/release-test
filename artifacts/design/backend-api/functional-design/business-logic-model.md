# Business Logic Model — Backend API Unit

Technology-agnostic business logic covering authentication (US-01, US-02), task management scoped to owner (US-03–US-06), and admin management (US-07–US-10). Builds on the approved components/methods in Application Design (`AuthController`, `TaskController`, `AdminController`, `AuthMiddleware`, `RoleMiddleware`, `PasswordHasher`, `TokenService`, `UserDataAccess`, `TaskDataAccess`, `AdminSeeder`).

Decisions carried in from the approved Functional Design plan:
- Q1 = Minimal password validation (non-empty only)
- Q2 = Auth tokens expire after 1 hour
- Q3 = Block role changes that would leave zero admins
- Q4 = title ≤ 100 chars, description ≤ 1000 chars

---

## 1. Registration Flow (US-01)

**Trigger**: `POST /api/auth/register` → `AuthController.register`

**Logic**:
1. Validate request shape: `email` and `password` both present and non-empty strings (Q1 = minimal validation — no strength rule beyond non-empty).
2. Validate `email` is a syntactically valid email address (basic format check).
3. Call `UserDataAccess.findByEmail(email)`.
   - If a user already exists with this email → reject with `409 Conflict` ("Email already registered"). This enforces the US-01 "email must be unique" criterion.
4. Call `PasswordHasher.hash(password)` to produce a hash. The plaintext password is never persisted or logged.
5. Call `UserDataAccess.create({ email, passwordHash, role: 'user' })`.
   - Role is **always** hard-coded to `'user'` at this step — the request body's `role` field (if any) is ignored entirely. There is no code path by which a self-registration request can create an Admin account (enforces US-01's "Admin can never be self-selected at registration").
6. Call `TokenService.issue(user.id, user.role)` to produce a JWT (1 hour expiry, per Q2).
7. Respond `201 { token, user: { id, email, role: 'user' } }`.

**Failure paths**:
- Missing/empty email or password → `400` validation error.
- Invalid email format → `400` validation error.
- Duplicate email → `409` conflict error.

---

## 2. Login Flow (US-02)

**Trigger**: `POST /api/auth/login` → `AuthController.login`

**Logic**:
1. Validate request shape: `email` and `password` both present and non-empty.
2. Call `UserDataAccess.findByEmail(email)`.
   - If no user found → reject with a **generic** `401` error (e.g. "Invalid email or password") — never reveal whether the email itself was wrong (US-02 criterion).
3. Call `PasswordHasher.verify(password, user.passwordHash)`.
   - If verification fails → reject with the **same generic** `401` error as step 2 (indistinguishable from "email not found").
4. Call `TokenService.issue(user.id, user.role)` to produce a JWT (1 hour expiry).
5. Respond `200 { token, user: { id, email, role } }` — role is included so the frontend can render the correct UI (User vs Admin) immediately.

**Seeded Admin account note**: `admin@test.com` logs in through this exact same flow — there is no special-cased login path. Its first-login password behavior is entirely a function of what password `AdminSeeder` set at seed time (see §5) and is otherwise a completely ordinary login.

---

## 3. Auth/Role Enforcement (cross-cutting, all protected routes)

**`AuthMiddleware.verifyToken`** (applied to every route except register/login):
1. Read `Authorization: Bearer <token>` header. Missing header → `401`.
2. Call `TokenService.verify(token)`.
   - Expired token (>1 hour old, per Q2) or malformed/invalid signature → `401`.
3. On success, attach `req.user = { id: decoded.userId, role: decoded.role }` and call `next()`.

**`RoleMiddleware.requireAdmin`** (applied to all `/api/admin/*` routes, after `AuthMiddleware`):
1. If `req.user.role !== 'admin'` → `403 Forbidden`.
2. Else `next()`.

**Important**: role is read from the **token's own claim** (set at issue time), not re-fetched from the database on every request. This means a role change (US-09) takes effect on the affected user's **next login / next-issued token**, not instantly mid-session on an already-issued token — this is consistent with US-09's "takes effect immediately (on the user's next action/request)" when "next action" is interpreted as the next authenticated request using a freshly-issued token after re-login. (See Business Rule BR-09 in `business-rules.md` for the explicit statement of this tradeoff.)

---

## 4. Task CRUD — Owner-Scoped (US-03–US-06)

All task endpoints require `AuthMiddleware` (any authenticated role, including Admin acting on their own tasks).

### 4.1 Create Task (US-03)
`POST /api/tasks` → `TaskController.createTask`
1. Validate `title`: required, non-empty after trimming, ≤ 100 chars (Q4).
2. Validate `description` (if provided): ≤ 1000 chars (Q4). Absent description is allowed (optional field, per spec §4.2).
3. Call `TaskDataAccess.create({ title, description, ownerId: req.user.id })`.
4. Respond `201 { task }`.
5. Validation failure (missing/empty/oversized title, oversized description) → `400`.

### 4.2 List My Tasks (US-04)
`GET /api/tasks` → `TaskController.listTasks`
1. Call `TaskDataAccess.findAllByOwner(req.user.id)` — **always** scoped to the caller's own id, regardless of role. Admin viewing their own dashboard sees only their own tasks here (system-wide visibility is a separate admin-only endpoint, §5).
2. Respond `200 { tasks: [] }` — empty array (not an error) when the user has no tasks, so the frontend can render its empty state (US-04 criterion).

### 4.3 Edit Task (US-05)
`PUT /api/tasks/:id` → `TaskController.updateTask`
1. Call `TaskDataAccess.findById(id)`.
   - Not found → `404`.
2. Ownership check: if `task.ownerId !== req.user.id` → `403` (a user, including an Admin, cannot edit another user's task via this endpoint — admin's elevated access is read-only for other users' tasks, per US-08; it does not grant edit/delete rights over them).
3. Validate any provided `title`/`description` same rules as create; an edit that sets `title` to empty/missing is rejected with `400` (US-05 criterion).
4. Call `TaskDataAccess.update(id, { title?, description? })`.
5. Respond `200 { task }` with the updated record.

### 4.4 Delete Task (US-06)
`DELETE /api/tasks/:id` → `TaskController.deleteTask`
1. Call `TaskDataAccess.findById(id)`.
   - Not found → `404`.
2. Ownership check: same as edit — `task.ownerId !== req.user.id` → `403`.
3. Call `TaskDataAccess.deleteById(id)`.
4. Respond `204` (no body).

**Note on delete confirmation (US-06 "user is asked to confirm before permanent deletion")**: this is a frontend-only interaction concern (a confirm dialog before the DELETE call is ever made) — the backend performs the delete unconditionally and immediately once called; it has no separate "confirm" step of its own.

---

## 5. Admin Management (US-07–US-10)

All routes under `/api/admin/*` require `AuthMiddleware` + `RoleMiddleware.requireAdmin`.

### 5.1 View All Users (US-07)
`GET /api/admin/users` → `AdminController.listUsers`
1. Call `UserDataAccess.findAll()`.
2. Respond `200 { users: [{ id, email, role }] }` — password hashes are never included in the response payload.

### 5.2 View All Tasks (US-08)
`GET /api/admin/tasks` → `AdminController.listAllTasks`
1. Call `TaskDataAccess.findAllWithOwner()` — unscoped, joined with each task's owner email.
2. Respond `200 { tasks: [{ id, title, description, ownerId, ownerEmail }] }`.

### 5.3 Change User Role (US-09)
`PATCH /api/admin/users/:id/role` → `AdminController.changeUserRole`
1. Validate `role` is exactly `'user'` or `'admin'` → else `400`.
2. Call `UserDataAccess.findById(id)` — not found → `404`.
3. **Zero-admin safeguard (Q3)**: if this change would demote the **last remaining Admin** (the target user's current role is `'admin'`, the new role is `'user'`, and `UserDataAccess.findAll()` filtered to `role === 'admin'` has exactly one entry — this target user) → reject with `400` ("Cannot remove the last remaining Admin"). This applies even if the admin is demoting **themselves** (per Q3, no special-case carve-out for self vs. other).
4. Otherwise call `UserDataAccess.updateRole(id, role)`.
5. Respond `200 { user }` with the updated record (sans password hash).

### 5.4 Delete User (US-10)
`DELETE /api/admin/users/:id` → `AdminController.deleteUser`
1. Call `UserDataAccess.findById(id)` — not found → `404`.
2. **Zero-admin safeguard, applied consistently with §5.3**: if the target user is the last remaining Admin, reject with `400` ("Cannot delete the last remaining Admin") — deleting the last admin is equivalent in effect to demoting them, so the same safeguard applies (see BR-10 in `business-rules.md`).
3. Call `UserDataAccess.deleteById(id)` — this cascades deletion of all of that user's owned tasks (via the Prisma relation's `onDelete: Cascade`, per `components.md` §8), satisfying US-10's cascade-delete criterion.
4. Respond `204`.

**Note on delete confirmation (US-10 "Admin is asked to confirm")**: same as §4.4 — a frontend-only concern; the backend deletes unconditionally once called.

---

## 6. Seeded Admin Account (spec §5)

`AdminSeeder.seedAdminIfMissing()` runs once at application startup:
1. Call `UserDataAccess.findByEmail('admin@test.com')`.
2. If found → do nothing (idempotent — safe to run on every restart).
3. If not found → hash a temporary/placeholder password via `PasswordHasher.hash(...)` and call `UserDataAccess.create({ email: 'admin@test.com', passwordHash, role: 'admin' })`.
4. The exact temporary-password value/mechanism is a **Release-phase decision** (per spec §5) — this unit's functional design only guarantees that (a) the account always exists with `role = 'admin'` after first startup, and (b) it authenticates through the completely ordinary Login Flow (§2) with whatever password Release establishes. No special-cased "first login" code path exists in this unit.

---

## 7. Cross-Cutting Error Response Shape

All error responses share a consistent shape so the frontend can handle them uniformly:

```
{ "error": { "message": "<human-readable message>" } }
```

HTTP status codes used throughout: `400` (validation), `401` (auth failure), `403` (authorization/ownership failure), `404` (not found), `409` (conflict — duplicate email).
