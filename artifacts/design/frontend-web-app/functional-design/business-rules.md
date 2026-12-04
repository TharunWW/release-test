# Business Rules — Frontend Web App

Client-side validation and rendering rules. These **mirror** the Backend API's authoritative rules (`backend-api/functional-design/business-rules.md`) for fast user feedback — the backend remains the source of truth and re-validates everything server-side (NFR-4); the frontend never trusts its own validation as sufficient.

## Client-Side Validation Rules

### FE-BR1: Password minimum length (mirrors BR-U2)
- Registration and AdminUI's create-user form must show an inline error if the password is under 8 characters, before allowing submit.

### FE-BR2: Leave request date validation (mirrors BR-L1, BR-L2)
- EmployeeUI's leave request form disables the "Submit" button (and shows an inline error) when:
  - `startDate` is empty, `endDate` is empty, or `reason` is empty (BR-L4)
  - `startDate` is before today's date (BR-L2) — the native date input's `min` attribute is additionally set to today's date to prevent picking a past date in supporting browsers, as a first line of defense
  - `endDate` is before `startDate` (BR-L1)
- Note: overlapping requests are **not** validated client-side (mirrors BR-L3 — overlaps are allowed by design).

### FE-BR3: Required fields on Admin user forms
- AdminUI's create/edit forms require `name` and a valid-looking `email` (basic format check) before enabling submit.

## Role-Based Rendering Rules

### FE-BR4: Route guarding by role
- `AdminUI` routes render only when `AuthState.user.role === 'Admin'`; otherwise redirect to the caller's own role-appropriate landing page (Employee → leave request view, Manager → all-requests view).
- `ManagerUI` routes render only for `role === 'Manager'` (Admin may also be granted read access to ManagerUI's all-requests list, consistent with the backend allowing `Manager`+`Admin` on `listAllLeaveRequests`).
- `EmployeeUI` (submission + "my requests") is available to any authenticated role, since any user (including Manager/Admin) can submit their own leave request per the backend's `createLeaveRequest`/`listMyLeaveRequests` rules.
- An unauthenticated visit to any protected route redirects to the login screen.

### FE-BR5: Action visibility by status (mirrors BR-L5)
- ManagerUI shows "Approve"/"Reject" buttons on a request row **only** when `status === 'Pending'`. `Approved`/`Rejected` rows render the status badge and `manager_comment` (if any) but no action buttons — consistent with the backend's one-way/terminal transition rule.

### FE-BR6: Deactivated user indication
- AdminUI's user list shows a "Deactivated" badge and disables the "Deactivate" button (replacing it with a disabled/greyed state) for any user with `is_active === false`, rather than hiding the row — Admin must still be able to see and later edit deactivated users.

## Error Handling Rule

### FE-BR7: Uniform error envelope handling
- `ApiClientComponent` parses every non-2xx response as `{ error: { code, message } }` (per the backend's error envelope) and surfaces `message` in the calling component's `error` state field — forms never show a raw/unparsed error or a generic "Something went wrong" when a specific message is available.
- A `401` response from any call (other than login) clears `AuthState` and redirects to login (expired/invalid token per BR-T1).
