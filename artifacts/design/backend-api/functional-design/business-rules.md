# Business Rules — Backend API

Validation rules, role-based access rules, and state-transition rules, incorporating the approved answers in `design/plans/backend-api-functional-design-plan.md`.

## Validation Rules

### BR-U1: First-user-becomes-Admin bootstrap
- On `register`, the service calls `UserRepository.countAll()` **before** inserting the new row.
- If `countAll() === 0` → new user's `role = 'Admin'`.
- Otherwise → new user's `role = 'Employee'` (self-registration always defaults to Employee; only an Admin can later promote via `updateUser`).
- This check-then-insert must happen inside a single transaction (or equivalent serialized access) to avoid a race where two near-simultaneous registrations could both read `count === 0`.

### BR-U2: Password policy *(Q1 = A)*
- Minimum 8 characters. No additional complexity rule (no mandatory number/symbol) — simple internal app.
- Enforced at registration (`AuthComponent.register`) and at Admin-initiated user creation (`UserManagementComponent.createUser`).
- Violation → `AppError('VALIDATION_ERROR', 400, "Password must be at least 8 characters")`.

### BR-U3: Email uniqueness
- `email` must be unique, case-insensitively, across all users (active and deactivated).
- Violation on `register` or `createUser` → `AppError('VALIDATION_ERROR', 400, "Email already in use")`.

### BR-U4: Role validity on Admin-assigned roles
- `createUser` and `updateUser` must reject any `role` value outside `Employee | Manager | Admin` → `AppError('VALIDATION_ERROR', 400, "Invalid role")`.

### BR-L1: End date must not precede start date
- `createLeaveRequest` requires `end_date >= start_date`.
- Violation → `AppError('VALIDATION_ERROR', 400, "endDate must not be before startDate")`. (Per NFR-4.)

### BR-L2: No past-dated leave requests *(Q2 = A)*
- `createLeaveRequest` requires `start_date >= today` (server date, UTC-normalized).
- Violation → `AppError('VALIDATION_ERROR', 400, "startDate must not be in the past")`.

### BR-L3: Overlapping requests are allowed *(Q3 = A)*
- The system does **not** block a new leave request whose date range overlaps an existing `Pending` or `Approved` request for the same employee. The Manager is trusted to judge overlapping requests manually during approval.
- No overlap check is performed in `createLeaveRequest`.

### BR-L4: Required fields
- `reason` is required (1–500 chars) on `createLeaveRequest`. Violation → `VALIDATION_ERROR`.

## Role-Based Access Rules

### BR-R1: Route-level authorization
- Every route except `POST /api/auth/register` and `POST /api/auth/login` requires a valid JWT (`verifyToken` middleware) → otherwise `AppError('UNAUTHORIZED', 401)`.
- `UserManagementComponent` routes require `requireRole(['Admin'])` → otherwise `AppError('FORBIDDEN', 403)`.
- `LeaveRequestComponent`'s approve/reject routes and `listAllLeaveRequests` require `requireRole(['Manager', 'Admin'])` → otherwise `FORBIDDEN`.
- `createLeaveRequest` and `listMyLeaveRequests` require any authenticated role (Employee, Manager, or Admin may submit/view their own requests).

### BR-R2: Ownership scoping
- `listMyLeaveRequests` always scopes to `employee_id === <authenticated caller's id>` — the id is taken from the verified JWT, never from a client-supplied parameter, to prevent one employee viewing another's requests through this endpoint.

### BR-R3: Deactivated users are denied authentication
- `login` must check `is_active === true` after verifying the password hash; if `false`, respond `AppError('UNAUTHORIZED', 401, "Account is deactivated")` — same status/shape as a bad password, to avoid revealing account existence/state to an unauthenticated caller.
- A deactivated user's existing JWT (if issued before deactivation) is still technically valid until expiry (see BR-T1) since this is a stateless-JWT design with no revocation list in v1 — acceptable given the 24h expiry and internal-tool scope (documented limitation, not a defect).

## State-Transition Rules

### BR-L5: Leave request status is one-way and terminal
- Valid transitions: `Pending → Approved`, `Pending → Rejected`. No other transition is permitted (no `Approved → Rejected`, no re-opening a decided request — FR-17).
- `approveLeaveRequest` / `rejectLeaveRequest` must first load the request and verify `status === 'Pending'`; if not, throw `AppError('CONFLICT', 409, "Request is not Pending")`.

### BR-L6: Manager comment is optional and only settable at decision time
- `manager_comment` may only be written by `approveLeaveRequest`/`rejectLeaveRequest`, never by the employee at creation time, and never edited after the decision (no edit endpoint exists for a decided request per BR-L5).

### BR-U5: Deactivation does not delete history
- `deactivateUser` only flips `is_active` to `false`; it never deletes or anonymizes the user's row or their `LeaveRequest` history (FR-9) — `listAllLeaveRequests` continues to include requests from deactivated employees.

## Token/Session Rule

### BR-T1: JWT expiry *(Q4 = A)*
- Issued JWTs expire **24 hours** after issuance. On expiry, `verifyToken` middleware rejects the request with `AppError('UNAUTHORIZED', 401, "Token expired")`, requiring the user to log in again.
