# Integration Test Instructions — Leave Management System

## Purpose
Validate that the Frontend Web App and Backend API units actually work together — not just
that each passes its own mocked unit tests — by exercising the real end-to-end leave
request lifecycle against a running backend.

## Setup Integration Test Environment

### 1. Start the Backend API (real process, not mocked)
```bash
cd code/backend
cp .env.example .env    # if not already done
npm start                # http://localhost:5000
```

### 2. Confirm the Backend Is Reachable
```bash
curl -i http://localhost:5000/api/auth/me
```
Expected: `401 UNAUTHORIZED` with the standard error envelope (`{ "error": { "code":
"UNAUTHORIZED", ... } }`) — this confirms the server booted AND the auth middleware and
error-handling middleware are wired correctly (a bare health check would not prove this).

### 3. Start the Frontend Web App
```bash
cd code/frontend
cp .env.example .env    # if not already done
npm run dev              # http://localhost:5173
```

## Test Scenarios

### Scenario 1: First-User-Becomes-Admin Registration (FR-2, FR-3)
- **Description**: The very first account ever registered must become Admin; every
  subsequent registration defaults to Employee.
- **Setup**: Fresh `code/backend/data/leave_management.sqlite` (delete the file if one
  already exists, so this is genuinely the first user).
- **Test Steps**:
  1. `POST /api/auth/register` with a new email → expect `201`, `role: "Admin"`.
  2. `POST /api/auth/register` with a second new email → expect `201`, `role: "Employee"`.
- **Expected Results**: First response has `role: "Admin"`; second has `role: "Employee"`.
- **Cleanup**: none required — subsequent scenarios build on this data.

### Scenario 2: Admin Creates a Manager and an Employee (FR-7, FR-8)
- **Description**: Admin can create users with any role.
- **Setup**: Use the Admin token from Scenario 1.
- **Test Steps**:
  1. `POST /api/users` with `role: "Manager"` using the Admin's Bearer token → expect `201`.
  2. Attempt the same call using the Employee token from Scenario 1 → expect `403 FORBIDDEN`.
- **Expected Results**: Only the Admin-authenticated call succeeds.

### Scenario 3: Employee Submits a Leave Request, Manager Approves It (FR-11, FR-13, FR-14)
- **Description**: The core cross-unit workflow — frontend-submitted form data must reach
  the backend in the exact shape it expects, and status must transition correctly.
- **Setup**: Use the Employee and Manager accounts from Scenarios 1–2. Perform this one via
  the **running frontend UI** at `http://localhost:5173`, not raw `curl`, to prove the two
  units' real contract (not just the documented one) matches.
- **Test Steps**:
  1. Log in as the Employee in the browser, go to "My Requests", submit a request with a
     future `startDate`/`endDate` and a reason.
  2. Confirm it appears with `status: "Pending"`.
  3. Log in as the Manager in another session, go to "All Requests", locate the new request,
     click Approve.
  4. Refresh the Employee's "My Requests" view.
- **Expected Results**: Request shows `status: "Approved"` for both roles; the Approve
  action is no longer available once a request leaves `Pending` (FE-BR5); a second
  Approve/Reject attempt on the same request returns `409 CONFLICT` (one-way transition).
- **Cleanup**: none required.

### Scenario 4: Admin Deactivates a User, Their History Is Preserved (FR-9)
- **Description**: Deactivation must not delete the user or their leave request history.
- **Test Steps**:
  1. `PATCH /api/users/:id/deactivate` on the Employee from Scenario 3, as Admin.
  2. `GET /api/leave-requests` as Manager or Admin.
- **Expected Results**: The deactivated employee's request from Scenario 3 is still present
  in the list; the user record still shows `is_active: false` rather than being deleted.

## Run Integration Tests

These scenarios are intended to be run manually (via `curl`/browser) for this Simple-scope
project, and are the exact scenarios the Verify phase's CI pipeline automates as part of its
pipeline run (see `artifacts/verify/` once that phase runs). No separate integration test
runner/config is defined in the code itself beyond the unit test suites in
`unit-test-instructions.md`.

### Verify Service Interactions
- **Key scenarios**: the 4 above — registration/role bootstrap, admin user management
  authorization, full leave request lifecycle, and deactivation-preserves-history.
- **Expected Results**: all steps produce the status codes and payload shapes documented in
  `artifacts/build/backend-api/docs/api-documentation.md`.
- **Logs Location**: backend console output (stdout) while `npm start`/`npm run dev` is running.

### Cleanup
```bash
# Stop both dev servers (Ctrl+C in each terminal)
rm code/backend/data/leave_management.sqlite   # if a clean slate is needed for a re-run
```
