# Business Logic Model — Frontend Web App

UI-side process flows for the Leave Management System's Frontend Web App unit, consuming the Backend API per `app-architecture/component-dependency.md`'s cross-unit contract.

## Process 1: Login

**Component**: `AuthUI.submitLogin(email, password)`

**Flow**:
1. Client-side: require both fields non-empty (disable submit otherwise).
2. Call `ApiClientComponent.request('POST', '/api/auth/login', { email, password })`.
3. On success (`{ user, token }`): store `token` in `localStorage` + in-memory `AuthState`; set `AuthState.user = user`; redirect to the role-appropriate landing route (Admin → user list, Manager → all-requests, Employee → my-requests).
4. On failure: show the parsed error message (FE-BR7) inline on the form; do not clear the entered email.

## Process 2: Registration

**Component**: `AuthUI.submitRegistration(name, email, password)`

**Flow**:
1. Client-side validation: FE-BR1 (password length), required `name`/`email`, basic email format.
2. Call `ApiClientComponent.request('POST', '/api/auth/register', { name, email, password })`.
3. On success: identical to Process 1 step 3 (registration returns a token too, so the user is logged in immediately — no separate login step needed, mirroring `AuthService.register`'s response shape).
4. On failure (e.g. email already in use — BR-U3): show the parsed error message inline.

## Process 3: Route protection / role-based navigation (cross-cutting)

**Flow**:
1. On app load, if a `token` exists in `localStorage`, call `GET /api/auth/me` to rehydrate `AuthState.user` (handles page refresh within the 24h expiry window).
2. If that call 401s (expired/invalid token), clear `AuthState` and redirect to login (FE-BR7).
3. Every route is wrapped in a guard component that checks `AuthState.isAuthenticated` and, where applicable, `AuthState.user.role` against FE-BR4 before rendering its children; otherwise it redirects.

## Process 4: Admin user management

**Component**: `AdminUI`

**Flow**:
- `loadUsers()` on mount → `GET /api/users` → render list (name, email, role, active/deactivated badge per FE-BR6).
- `submitCreateUser(name, email, password, role)` → client validation (FE-BR1, FE-BR3) → `POST /api/users` → on success, append to list / re-fetch; on failure, show inline error.
- `submitEditUser(id, changes)` → `PUT /api/users/:id` → on success, update the row in place; on failure, show inline error.
- `deactivateUser(id)` → confirm action (simple browser `confirm()` or inline confirm state, given Simple-workflow scope) → `PATCH /api/users/:id/deactivate` → on success, update the row's `is_active` flag and badge (FE-BR6).

## Process 5: Employee leave request submission + history

**Component**: `EmployeeUI`

**Flow**:
- `loadMyRequests()` on mount → `GET /api/leave-requests` (role=Employee scopes server-side to own requests) → render as a list/table with status badges, sorted newest first (matches backend ordering).
- `submitLeaveRequest(startDate, endDate, reason)` → client validation (FE-BR2) → `POST /api/leave-requests` → on success, clear the form and prepend the new `Pending` request to the list (optimistic insert, reconciled against the server response); on failure, show inline error and keep the entered values.

## Process 6: Manager leave review

**Component**: `ManagerUI`

**Flow**:
- `loadAllRequests()` on mount → `GET /api/leave-requests` (role=Manager/Admin returns all requests) → render as a list/table, newest first, with a status badge per row.
- For each `Pending` row (FE-BR5), render "Approve"/"Reject" buttons and an optional comment input:
  - `approveRequest(id, comment?)` → `PATCH /api/leave-requests/:id/approve` → on success, update that row's `status` to `Approved` and `manager_comment` in place, hide its action buttons.
  - `rejectRequest(id, comment?)` → `PATCH /api/leave-requests/:id/reject` → same as approve, with `status: Rejected`.
  - On failure (e.g. `409 CONFLICT` if another Manager already acted on it — a realistic race in a flat-Manager-model app): show the parsed error and re-fetch the row's current status so the UI doesn't display stale action buttons.
