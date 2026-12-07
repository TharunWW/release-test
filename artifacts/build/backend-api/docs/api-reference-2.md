# Backend API — Reference (Version 2)

Base URL: `{BACKEND_URL}` (routes below show their full mounted path — note `/health` is **not** under `/api`, everything else is)

All authenticated endpoints require header: `Authorization: Bearer <token>`

Role values used throughout the API are **lowercase**: `"user"` | `"admin"`.

Every error response uses the shape: `{ "error": { "message": string } }`.

Version 2 adds per-task star feedback: `PUT/GET /api/tasks/:taskId/feedback`, `GET /api/admin/feedback`, and a `myRating` field on task lists.

## Auth

### `POST /api/auth/register`
Registers a new user with role `"user"` (role can never be elevated via this endpoint).

**Body**: `{ "email": string, "password": string }`

**Responses**:
- `201` → `{ "token": string, "user": { "id", "email", "role" } }`
- `409` → email already registered (BR-01)
- `400` → missing/invalid email or password (BR-02)

### `POST /api/auth/login`
**Body**: `{ "email": string, "password": string }`

**Responses**:
- `200` → `{ "token": string, "user": { "id", "email", "role" } }`
- `401` → invalid credentials — identical response whether the email doesn't exist or the password is wrong (BR-03, BR-04)

Token expires in 1 hour (BR-06). Role is embedded as a snapshot in the token at issue time (BR-07).

## Tasks (auth required, owner-scoped — BR-08)

### `GET /api/tasks`
Returns `{ "tasks": [...] }` — only the authenticated user's own tasks. **v2:** each task also carries `myRating`: the caller's own rating (1–5) or `null`.

### `POST /api/tasks`
**Body**: `{ "title": string (required, ≤100 chars), "description": string (optional, ≤1000 chars) }`
- `201` → `{ "task": { "id", "title", "description", "ownerId", "createdAt", "updatedAt" } }`
- `400` → validation failure (missing/too-long title, too-long description)

### `PUT /api/tasks/:id`
Updates a task — only if owned by the requester (BR-09). Body may include `title` and/or `description`.
- `200` → `{ "task": {...} }`
- `403` → not the owner (even an Admin cannot edit another user's task via this endpoint)
- `404` → task not found

### `DELETE /api/tasks/:id`
Deletes a task — only if owned by the requester (BR-09). **v2:** all feedback on the task is removed with it.
- `204` → deleted, empty body
- `403` → not the owner
- `404` → task not found

## Feedback (auth required)

A feedback entry is a whole-number star rating from 1 to 5 — no comment. One entry per user per task; submitting again edits it. The caller must own the task or be an admin.

### `PUT /api/tasks/:taskId/feedback`
Creates or updates the caller's rating for the task.

**Body**: `{ "rating": integer 1..5 }`

**Responses**:
- `200` → `{ "feedback": { "id", "taskId", "userId", "rating", "createdAt", "updatedAt" } }`
- `400` → rating missing, not a whole number, or outside 1–5 (checked first)
- `403` → caller is neither the task owner nor an admin
- `404` → task not found

### `GET /api/tasks/:taskId/feedback`
Returns the caller's own feedback on the task.

**Responses**:
- `200` → `{ "feedback": { ... } }` or `{ "feedback": null }` if not yet rated
- `403` → caller is neither the task owner nor an admin
- `404` → task not found

## Admin (auth + `role: "admin"` required on every route below)

### `GET /api/admin/users`
`200` → `{ "users": [{ "id", "email", "role" }] }`

### `GET /api/admin/tasks`
`200` → `{ "tasks": [{ "id", "title", "description", "ownerId", "ownerEmail", "createdAt", "updatedAt", "myRating" }] }` — every task in the system, each annotated with its owner's email (BR-10). `myRating` is the calling admin's own rating or `null`.

### `GET /api/admin/feedback`
Read-only list of all feedback, newest first. No filters, no delete.

`200` → `{ "feedback": [{ "id", "taskId", "taskTitle", "userId", "userEmail", "rating", "createdAt", "updatedAt" }] }`

### `PATCH /api/admin/users/:id/role`
**Body**: `{ "role": "user" | "admin" }`
- `200` → `{ "user": { "id", "email", "role" } }`
- `400` → invalid `role` value, OR blocked by the zero-admin safeguard (demoting the last remaining admin — applies even to self-demotion) (BR-12)
- `404` → user not found

Changing a role does not affect existing feedback.

### `DELETE /api/admin/users/:id`
Deletes a user and cascades deletion of their tasks (BR-13, BR-14). **v2:** also removes the feedback the user wrote and the feedback on their tasks.
- `204` → deleted, empty body
- `400` → blocked by the zero-admin safeguard (deleting the last remaining admin)
- `404` → user not found

## Health

### `GET /health`
**Not** prefixed with `/api`.
- `200` → `{ "status": "ok" }`

## Seeded Admin Account (BR-15)

On first startup, if no `admin`-role user exists, the server creates one using
`ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` from the environment (falling back to a
fixed placeholder password only if the env var isn't set, so local/dev boots stay
possible — Release documents the real first-login password procedure). The seeder is
idempotent — it will not create a duplicate admin on subsequent restarts.
