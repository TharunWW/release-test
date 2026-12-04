# Unit-to-Functional-Requirement Map — Leave Management System

> User Stories stage was skipped per the approved execution plan. This map assigns each Functional Requirement (FR) from `artifacts/inception/specs/specs.md` to the unit(s) responsible for implementing it, in place of a story map.

## Backend API

| FR | Description |
|---|---|
| FR-1 | User registration and login (username/email + password) |
| FR-2 | First registered user automatically becomes Admin |
| FR-3 | Subsequent users default to Employee role unless changed by Admin |
| FR-4 | Only authenticated users can access protected routes; role-based route protection (server-side enforcement) |
| FR-5 | Admin can view a list of all users |
| FR-6 | Admin can create new user accounts |
| FR-7 | Admin can edit a user's details and change their role |
| FR-8 | Admin can deactivate a user account |
| FR-9 | Deactivated users cannot log in; historical leave records remain visible |
| FR-10 | Employee can submit a leave request (start date, end date, reason) |
| FR-11 | Leave tracked as single generic type, no balance/quota logic |
| FR-12 | Employee can view list/status of their own leave requests |
| FR-13 | Employee cannot edit/delete a submitted request (enforced server-side) |
| FR-14 | Manager can view all leave requests from any employee |
| FR-15 | Manager can approve or reject any Pending request |
| FR-16 | Manager can optionally add a comment when approving/rejecting |
| FR-17 | Approved/Rejected requests become read-only (enforced server-side) |

## Frontend Web App

| FR | Description |
|---|---|
| FR-1 | Login/registration forms |
| FR-4 | Role-based rendering of protected routes/views (client-side) |
| FR-5 | Admin: user list screen |
| FR-6 | Admin: create user form |
| FR-7 | Admin: edit user form (details + role) |
| FR-8 | Admin: deactivate user action |
| FR-10 | Employee: leave request submission form |
| FR-12 | Employee: "my requests" status/history view |
| FR-13 | Employee: read-only view of submitted requests (no edit/delete UI) |
| FR-14 | Manager: all-requests list view |
| FR-15 | Manager: approve/reject actions |
| FR-16 | Manager: optional comment field on approve/reject |

## Coverage Check

All Functional Requirements (FR-1 through FR-17) are assigned to at least one unit. FR-2, FR-3, FR-9, FR-11, FR-17 are backend-only (business rules enforced server-side, no distinct frontend screen). Every other FR has both a backend (API/business logic) and frontend (UI) counterpart.

Non-Functional Requirements:
- NFR-1, NFR-2, NFR-3 — Backend API only
- NFR-4 — Both units (server-side + client-side validation)
- NFR-5 — Frontend Web App only
