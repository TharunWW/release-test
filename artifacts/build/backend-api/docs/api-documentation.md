# Backend API — Full Endpoint Reference

This is the authoritative contract the Frontend Web App unit builds against (see
`unit-of-work-dependency.md`). Base URL in local dev: `http://localhost:5000` (see
`code/backend/.env.example`'s `PORT`).

All request/response bodies are JSON. Protected routes require `Authorization: Bearer <token>`.

## Error Envelope

Every non-2xx response has this shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Password must be at least 8 characters" } }
```

| `code` | HTTP status | Thrown when |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Bad/missing input (fails a business rule) |
| `UNAUTHORIZED` | 401 | Missing/invalid/expired JWT, or invalid login credentials |
| `FORBIDDEN` | 403 | Valid JWT, but caller's role isn't permitted for this route |
| `NOT_FOUND` | 404 | Referenced id (user or leave request) doesn't exist |
| `CONFLICT` | 409 | Action invalid for the resource's current state (e.g. approving an already-decided request) |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

## Auth

### `POST /api/auth/register`
Public. Creates an account. **The very first account ever registered is automatically
assigned `role: "Admin"`** (FR-2); every account after that defaults to `"Employee"` (FR-3).

Request:
```json
{ "name": "Alice", "email": "alice@example.com", "password": "password1" }
```
Response `201`:
```json
{
  "user": { "id": "uuid", "name": "Alice", "email": "alice@example.com", "role": "Admin", "is_active": true, "created_at": "...", "updated_at": "..." },
  "token": "eyJhbGciOi..."
}
```
Errors: `VALIDATION_ERROR` (password < 8 chars, missing fields, invalid email, email already in use).

### `POST /api/auth/login`
Public.

Request: `{ "email": "alice@example.com", "password": "password1" }`
Response `200`: same shape as register's success response.
Errors: `UNAUTHORIZED` (wrong password, unknown email, or a deactivated account — all return
the same generic "Invalid email or password" message, by design, to avoid revealing account
state to an unauthenticated caller).

### `GET /api/auth/me`
Requires any valid token. Returns the caller's own `UserDTO`. Used by the frontend on app
load to rehydrate session state from a persisted token. A `401` here (expired/invalid token)
should be treated by the frontend as "please log in again."

## Users (Admin only — every route below requires `role: "Admin"`, else `403 FORBIDDEN`)

### `GET /api/users` → `200 UserDTO[]`
All users, active and deactivated.

### `POST /api/users`
Request: `{ "name", "email", "password", "role": "Employee"|"Manager"|"Admin" }` → `201 UserDTO`.
Errors: `VALIDATION_ERROR` (invalid role, password < 8 chars, email already in use).

### `PUT /api/users/:id`
Request (all fields optional, only provided ones are changed): `{ "name"?, "email"?, "role"? }` → `200 UserDTO`.
Errors: `NOT_FOUND`, `VALIDATION_ERROR` (invalid role, email already in use by another user).

### `PATCH /api/users/:id/deactivate`
No body. → `200 UserDTO` with `is_active: false`. Never deletes the user or their leave
request history (FR-9) — `GET /api/leave-requests` as Manager/Admin continues to include
their past requests.

## Leave Requests

### `POST /api/leave-requests`
Requires any valid token. The submitting user is always the authenticated caller — there is
no `employeeId` field in the request body.

Request: `{ "startDate": "2026-12-10", "endDate": "2026-12-12", "reason": "Family trip" }` → `201 LeaveRequestDTO` (`status: "Pending"`).
Errors: `VALIDATION_ERROR` (missing reason, invalid/missing dates, `startDate` in the past,
`endDate` before `startDate`). **Overlapping date ranges for the same employee are allowed**
— there is no overlap check.

### `GET /api/leave-requests`
Requires any valid token. **Response scope depends on the caller's role**:
- `Employee` → only their own requests (`employee_id === caller`), newest first.
- `Manager` or `Admin` → **all** requests across all employees, newest first — including
  requests submitted by now-deactivated employees.

### `PATCH /api/leave-requests/:id/approve`
Requires role `Manager` or `Admin`.
Request: `{ "managerComment"? }` → `200 LeaveRequestDTO` (`status: "Approved"`).
Errors: `NOT_FOUND`, `CONFLICT` (request is not currently `Pending`).

### `PATCH /api/leave-requests/:id/reject`
Same as approve, with `status: "Rejected"`.

## LeaveRequestDTO shape

```json
{
  "id": "uuid",
  "employee_id": "uuid",
  "start_date": "2026-12-10",
  "end_date": "2026-12-12",
  "reason": "Family trip",
  "status": "Pending",
  "manager_comment": null,
  "created_at": "2026-12-04T10:00:00.000Z",
  "updated_at": "2026-12-04T10:00:00.000Z"
}
```

## Local Dev Wiring Note (for the Frontend Web App unit)

- Default `PORT=5000` on this backend; the frontend's `VITE_API_BASE_URL` must default to
  `http://localhost:5000` to connect out of the box.
- CORS is enabled server-side (`CORS_ORIGIN`, default `http://localhost:5173` — Vite's
  default dev port) — no dev-time proxy is required as long as both default ports are used.
