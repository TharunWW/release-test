# Leave Management System — Backend API

Node.js/Express REST API backing the Leave Management System. Handles authentication,
user management, and the leave request lifecycle, persisted to a local SQLite database
file — no external database server required.

## Requirements

- Node.js 18+

## Setup

```bash
cd code/backend
npm install
cp .env.example .env
npm run dev
```

The server starts on `http://localhost:5000` by default (`PORT` in `.env`). The SQLite
database file is created automatically at `DB_PATH` (default `./data/leave_management.sqlite`)
the first time the server runs.

The **first account you register becomes Admin** automatically (FR-2) — every account
registered after that defaults to Employee (FR-3) unless an Admin changes its role.

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | HTTP port the server listens on | `5000` |
| `JWT_SECRET` | Secret used to sign JWTs — **must be set to a real secret outside local dev** | *(required)* |
| `JWT_EXPIRES_IN` | JWT lifetime | `24h` |
| `DB_PATH` | SQLite database file path | `./data/leave_management.sqlite` |
| `CORS_ORIGIN` | Allowed frontend origin for CORS | `http://localhost:5173` |

## Running Tests

```bash
npm test
```

All tests (repository, service, middleware, and route/integration tests) run against an
isolated **in-memory** SQLite database created per test file — they never touch the real
dev database file.

## API Reference

All endpoints are prefixed with `/api`. Protected endpoints require an
`Authorization: Bearer <token>` header. Every non-2xx response uses the error envelope:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Human-readable message" } }
```

| Code | HTTP Status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Bad/missing input |
| `UNAUTHORIZED` | 401 | Missing/invalid/expired token, or bad login credentials |
| `FORBIDDEN` | 403 | Authenticated, but role not permitted for this action |
| `NOT_FOUND` | 404 | Referenced id doesn't exist |
| `CONFLICT` | 409 | Action not valid for the resource's current state (e.g. re-deciding a request) |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

### Auth

| Method | Path | Auth | Request Body | Response |
|---|---|---|---|---|
| POST | `/auth/register` | — | `{ name, email, password }` | 201 `{ user, token }` |
| POST | `/auth/login` | — | `{ email, password }` | 200 `{ user, token }` |
| GET | `/auth/me` | Any authenticated | — | 200 `UserDTO` |

### Users (Admin only)

| Method | Path | Request Body | Response |
|---|---|---|---|
| GET | `/users` | — | 200 `UserDTO[]` |
| POST | `/users` | `{ name, email, password, role }` | 201 `UserDTO` |
| PUT | `/users/:id` | `{ name?, email?, role? }` | 200 `UserDTO` |
| PATCH | `/users/:id/deactivate` | — | 200 `UserDTO` (`is_active: false`) |

### Leave Requests

| Method | Path | Auth | Request Body | Response |
|---|---|---|---|---|
| POST | `/leave-requests` | Any authenticated | `{ startDate, endDate, reason }` | 201 `LeaveRequestDTO` |
| GET | `/leave-requests` | Any authenticated | — | 200 `LeaveRequestDTO[]` (own requests for Employee; all requests for Manager/Admin) |
| PATCH | `/leave-requests/:id/approve` | Manager, Admin | `{ managerComment? }` | 200 `LeaveRequestDTO` (`status: Approved`) |
| PATCH | `/leave-requests/:id/reject` | Manager, Admin | `{ managerComment? }` | 200 `LeaveRequestDTO` (`status: Rejected`) |

### Example

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"password1"}'
```

See `artifacts/build/backend-api/docs/api-documentation.md` for the full reference used
by the Frontend Web App unit, including example responses and error cases.
