# Business Logic Model — Backend API

Core business processes for the Leave Management System's Backend API unit, elaborating `app-architecture/services.md`'s orchestration steps with the full logic flow. References business rules (BR-*) defined in `business-rules.md` and entities defined in `domain-entities.md`.

## Process 1: User Registration (first-user-becomes-Admin bootstrap)

**Trigger**: `POST /api/auth/register` → `AuthService.register(name, email, password)`

**Flow**:
1. Validate `name`, `email` (format), `password` (BR-U2: ≥8 chars) are present and well-formed. Fail fast with `VALIDATION_ERROR` if not.
2. Check `UserRepository.findByEmail(email)` — if a row exists (any case), throw `VALIDATION_ERROR` (BR-U3, email already in use).
3. Call `UserRepository.countAll()`.
   - If `0` → `role = 'Admin'` (BR-U1).
   - Else → `role = 'Employee'`.
4. Hash `password` with bcrypt → `password_hash`.
5. `UserRepository.insert({ name, email, password_hash, role, is_active: true })`.
6. Issue a JWT encoding `{ userId, role }`, expiring in 24h (BR-T1).
7. Return `{ user: UserDTO, token }` (201 Created).

**Edge case**: Steps 2–3 must be effectively atomic per-request (BR-U1) — a single registration request should not re-check count mid-flight; no concurrent-registration race mitigation beyond ensuring the repository calls happen within one request's synchronous SQLite transaction (SQLite's default serialized access makes this safe in a single-process Node server).

## Process 2: Login

**Trigger**: `POST /api/auth/login` → `AuthService.login(email, password)`

**Flow**:
1. `UserRepository.findByEmail(email)` — not found → `UNAUTHORIZED` (401), generic message ("Invalid email or password") to avoid user enumeration.
2. Check `is_active === true` (BR-R3) — if `false`, same generic `UNAUTHORIZED` message (do not reveal deactivation state).
3. `bcrypt.compare(password, user.password_hash)` — mismatch → same generic `UNAUTHORIZED` message.
4. Issue JWT `{ userId, role }`, 24h expiry.
5. Return `{ user: UserDTO, token }` (200 OK).

## Process 3: Authenticated request gate (cross-cutting, applies to every protected route)

**Trigger**: Any request to a protected route.

**Flow** (middleware chain, per `component-methods.md`):
1. `verifyToken` — extract `Authorization: Bearer <token>` header; missing/malformed → `UNAUTHORIZED`. Verify signature + expiry → expired/invalid → `UNAUTHORIZED` (BR-T1). On success, attach `{ userId, role }` to the request context.
2. `requireRole([...])` (where applicable) — compare attached `role` against the allowed list for this route → mismatch → `FORBIDDEN` (BR-R1).
3. Route handler proceeds to call its service method.

## Process 4: Admin user management

**Trigger**: `GET/POST/PUT/PATCH /api/users*` (all gated by Process 3 with `requireRole(['Admin'])`)

**Flow**:
- `listUsers()` → `UserRepository.findAll()` → map each to `UserDTO` (strip `password_hash`).
- `createUser(name, email, password, role)` → validate `role` is one of the 3 valid values (BR-U4), validate email uniqueness (BR-U3) and password policy (BR-U2), hash password, insert with `is_active: true`.
- `updateUser(userId, changes)` → `UserRepository.findById` (404 if missing) → apply only the provided fields (`name`/`email`/`role`) → validate `role` if present (BR-U4) → `UserRepository.update`.
- `deactivateUser(userId)` → `UserRepository.findById` (404 if missing) → `UserRepository.update({ is_active: false })` (BR-U5: history untouched).

## Process 5: Leave request submission (Employee)

**Trigger**: `POST /api/leave-requests` → `LeaveRequestService.createLeaveRequest(employeeId, startDate, endDate, reason)` — `employeeId` is always the authenticated caller's id from the JWT (BR-R2), never a request body field.

**Flow**:
1. Validate `reason` present (BR-L4), `startDate`/`endDate` present and well-formed dates.
2. Validate `startDate >= today` (BR-L2) — else `VALIDATION_ERROR`.
3. Validate `endDate >= startDate` (BR-L1) — else `VALIDATION_ERROR`.
4. No overlap check performed (BR-L3 — overlaps are explicitly allowed).
5. `LeaveRequestRepository.insert({ employee_id, start_date, end_date, reason, status: 'Pending', manager_comment: null })`.
6. Return `LeaveRequestDTO` (201 Created).

## Process 6: Leave request listing

**Trigger**: `GET /api/leave-requests`

**Flow**:
- If caller's role is `Employee`: `listMyLeaveRequests(employeeId)` → `LeaveRequestRepository.findByEmployeeId(employeeId)`, newest first (ORDER BY `created_at DESC`).
- If caller's role is `Manager` or `Admin`: `listAllLeaveRequests()` → `LeaveRequestRepository.findAll()`, newest first — includes requests from deactivated employees (BR-U5).

## Process 7: Leave request approval / rejection (Manager)

**Trigger**: `PATCH /api/leave-requests/:id/approve` or `/reject` → gated by Process 3 with `requireRole(['Manager','Admin'])`.

**Flow**:
1. `LeaveRequestRepository.findById(id)` — not found → `NOT_FOUND` (404).
2. Verify `status === 'Pending'` (BR-L5) — else `CONFLICT` (409, "Request is not Pending").
3. `LeaveRequestRepository.update(id, { status: 'Approved' | 'Rejected', manager_comment: managerComment ?? null })` (BR-L6).
4. Return updated `LeaveRequestDTO` (200 OK).

**Edge case**: Steps 1–3 are check-then-act — in a single-process Node/SQLite server this is effectively serialized per request, so a double-approve race (two near-simultaneous approve calls on the same id) is prevented by SQLite's connection-level serialization; the second call's `findById` will see the already-updated `status` if it runs after the first `update` commits.
