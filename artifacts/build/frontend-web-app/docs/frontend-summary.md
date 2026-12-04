# Frontend Web App — Code Summary

Summary of the generated React (Vite + Tailwind) implementation, for traceability back to
`artifacts/design/frontend-web-app/functional-design/` and
`artifacts/build/plans/frontend-web-app-code-generation-plan.md`.

## Component Map

```
App (AuthProvider + Router)
├── /login            → LoginPage                 (AuthUI.submitLogin)
├── /register          → RegisterPage               (AuthUI.submitRegistration)
└── ProtectedRoute (auth guard) → ProtectedLayout (NavBar + Outlet)
    ├── /                      → RoleHomeRedirect
    ├── /my-requests           → MyRequestsPage      → LeaveRequestForm, MyRequestsList
    ├── ProtectedRoute(Admin)
    │   └── /admin/users       → AdminUsersPage      → UserList, UserFormModal
    └── ProtectedRoute(Manager, Admin)
        └── /all-requests      → AllRequestsPage     → AllRequestsList → ApproveRejectControl

Shared: ApiClientComponent (apiClient.js), AuthContext, ProtectedRoute, StatusBadge,
EmptyState, Spinner, ErrorBanner, validators.js, dateUtils.js
```

## API Integration Summary

Every screen calls the Backend API exclusively through `apiClient.js`, which attaches the
JWT, parses the `{ error: { code, message } }` envelope (FE-BR7), and auto-logs-out on any
unexpected `401`. Exact endpoints consumed, confirmed against
`artifacts/build/backend-api/docs/api-documentation.md`:

| Screen | Endpoints |
|---|---|
| LoginPage / RegisterPage | `POST /api/auth/login`, `POST /api/auth/register` |
| AuthContext (app load) | `GET /api/auth/me` |
| AdminUsersPage | `GET /api/users`, `POST /api/users`, `PUT /api/users/:id`, `PATCH /api/users/:id/deactivate` |
| MyRequestsPage | `GET /api/leave-requests`, `POST /api/leave-requests` |
| AllRequestsPage | `GET /api/leave-requests`, `PATCH /api/leave-requests/:id/approve`, `PATCH /api/leave-requests/:id/reject` |

## Local Dev Wiring

`VITE_API_BASE_URL` defaults to `http://localhost:5000`, matching the Backend API's default
`PORT`; the Backend API's `CORS_ORIGIN` defaults to `http://localhost:5173`, matching Vite's
default dev port — both services connect out of the box with no proxy required when run
with their default `.env.example` values.

## Business Rules Implemented

FE-BR1 (password length), FE-BR2 (leave request date validation), FE-BR3 (required admin
user fields), FE-BR4 (role-based route guarding), FE-BR5 (action visibility by status),
FE-BR6 (deactivated user indication), FE-BR7 (uniform error envelope handling) — all
implemented exactly as specified in `business-rules.md`.

## Styling

Tailwind CSS throughout (utility classes only, no ad-hoc inline styles), `lucide-react`
icons for status/nav/actions, and the full Enterprise UI Baseline: type scale, color
system (brand + semantic status colors), spacing system, interactive states on every
button/input, and designed empty/loading/error states on every list screen — per the
styling approach recorded in `frontend-components.md`.
