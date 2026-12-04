# Code Generation Plan — Frontend Web App

## Unit Context

**Unit**: Frontend Web App (React SPA) — `code/frontend/`

**Responsibility**: Role-specific UI (Admin / Manager / Employee) consuming the Backend API's REST endpoints over HTTP/JSON. Owns no business logic or persistence (per `app-architecture/app-architecture.md`).

**Functional Requirements implemented** (FR references per `inception/units/unit-of-work-story-map.md`): FR-1, FR-4, FR-5, FR-6, FR-7, FR-8, FR-10, FR-12, FR-13, FR-14, FR-15, FR-16; NFR-4 (client half), NFR-5.

**Dependencies**: Runtime dependency on the Backend API (REST over HTTP/JSON) per `component-dependency.md`. Built against the Backend API's finalized contract in `artifacts/build/backend-api/docs/api-documentation.md` (Backend API unit's Step 3 output) — exact paths/shapes read from there, not assumed.

**Interfaces consumed** (exact paths, confirmed against the Backend API unit's routes):
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/users`, `POST /api/users`, `PUT /api/users/:id`, `PATCH /api/users/:id/deactivate`
- `POST /api/leave-requests`, `GET /api/leave-requests`, `PATCH /api/leave-requests/:id/approve`, `PATCH /api/leave-requests/:id/reject`

**Local-dev wiring**: `REACT_APP_API_BASE_URL`-equivalent env var (`VITE_API_BASE_URL`) defaults to `http://localhost:5000`, matching the Backend API's default `PORT=5000` from its `.env.example` — no proxy needed since the backend enables CORS (per `unit-of-work.md`'s approved Q2=A communication approach).

**Tech choices for this plan** (consistent with `frontend-components.md`):
- **Vite** + React (lean, fast dev server — appropriate for Simple-scope app) with `react-router-dom` for routing.
- **Tailwind CSS** (+ `postcss`, `autoprefixer`) per the approved styling approach.
- `lucide-react` for icons (status badges, nav, actions) per the Enterprise UI Baseline.
- `vitest` + `@testing-library/react` + `@testing-library/jest-dom` for component tests (Vite-native test runner).

---

## Step 1: Foundation — Scaffold, API Client, Auth Context, Shared UI

- [ ] `code/frontend/package.json` — deps above, `dev`/`build`/`test` scripts
- [ ] `code/frontend/.env.example` — `VITE_API_BASE_URL=http://localhost:5000`
- [ ] `code/frontend/.gitignore` — `node_modules/`, `dist/`, `.env`
- [ ] `code/frontend/vite.config.js` — React plugin + vitest config
- [ ] `code/frontend/tailwind.config.js` — content paths, color/spacing tokens per `frontend-components.md`'s styling approach
- [ ] `code/frontend/postcss.config.js`
- [ ] `code/frontend/index.html` — root HTML, mounts `#root`
- [ ] `code/frontend/src/main.jsx` — React root render, imports `index.css`
- [ ] `code/frontend/src/index.css` — Tailwind directives
- [ ] `code/frontend/src/App.jsx` — `AuthProvider` + `Router` + route tree skeleton (per Component Hierarchy)
- [ ] `code/frontend/src/api/apiClient.js` — `ApiClientComponent`: base URL + JWT header, parses `{ error: { code, message } }` envelope (FE-BR7), 401 → clears auth + redirects
- [ ] `code/frontend/src/context/AuthContext.jsx` — `AuthProvider`, `useAuth()`, `AuthState { token, user, isAuthenticated }`, `localStorage` token persistence, `GET /api/auth/me` rehydration on load
- [ ] `code/frontend/src/routes/ProtectedRoute.jsx` — route guard checking `isAuthenticated` + optional `allowedRoles` (FE-BR4)
- [ ] `code/frontend/src/utils/validators.js` — client-side mirrors of BR-U2/BR-L1/BR-L2/BR-L4 (FE-BR1, FE-BR2, FE-BR3)
- [ ] `code/frontend/src/utils/dateUtils.js` — today's-date helper for the `min` date-input attribute, date formatting for display
- [ ] `code/frontend/src/components/common/StatusBadge.jsx` — semantic color badge (Pending/Approved/Rejected) with icon
- [ ] `code/frontend/src/components/common/EmptyState.jsx` — icon + copy empty-list treatment
- [ ] `code/frontend/src/components/common/Spinner.jsx` — loading treatment
- [ ] `code/frontend/src/components/common/ErrorBanner.jsx` — visually distinct error panel (FE-BR7)
- [ ] `code/frontend/tests/api/apiClient.test.js`
- [ ] `code/frontend/tests/utils/validators.test.js`
- [ ] `code/frontend/tests/routes/ProtectedRoute.test.jsx`
- [ ] `code/frontend/tests/components/common/StatusBadge.test.jsx`

## Step 2: Screens — Auth, Admin, Employee, Manager

- [ ] `code/frontend/src/pages/LoginPage.jsx` — `AuthUI.submitLogin` flow
- [ ] `code/frontend/src/pages/RegisterPage.jsx` — `AuthUI.submitRegistration` flow (FE-BR1)
- [ ] `code/frontend/src/components/layout/NavBar.jsx` — role display, logout, nav links by role (FE-BR4)
- [ ] `code/frontend/src/components/layout/ProtectedLayout.jsx` — wraps `NavBar` + `Outlet`
- [ ] `code/frontend/src/pages/AdminUsersPage.jsx` — composes `UserList` + `UserFormModal`, `loadUsers()`
- [ ] `code/frontend/src/components/admin/UserList.jsx` — table, Deactivated badge/disabled state (FE-BR6)
- [ ] `code/frontend/src/components/admin/UserFormModal.jsx` — create/edit modal (FE-BR1, FE-BR3)
- [ ] `code/frontend/src/pages/MyRequestsPage.jsx` — composes `LeaveRequestForm` + `MyRequestsList`
- [ ] `code/frontend/src/components/employee/LeaveRequestForm.jsx` — native date inputs with `min` (FE-BR2)
- [ ] `code/frontend/src/components/employee/MyRequestsList.jsx` — status-badged list, no pagination
- [ ] `code/frontend/src/pages/AllRequestsPage.jsx` — composes `AllRequestsList`
- [ ] `code/frontend/src/components/manager/AllRequestsList.jsx` — all-requests table
- [ ] `code/frontend/src/components/manager/ApproveRejectControl.jsx` — Pending-only actions (FE-BR5), 409-conflict re-fetch handling
- [ ] `code/frontend/tests/components/admin/UserFormModal.test.jsx`
- [ ] `code/frontend/tests/components/employee/LeaveRequestForm.test.jsx`
- [ ] `code/frontend/tests/components/manager/ApproveRejectControl.test.jsx`

## Step 3: Documentation and Deployment

- [ ] `code/frontend/README.md` — setup, run, env vars, screen-by-role summary
- [ ] `artifacts/build/frontend-web-app/docs/frontend-summary.md` — component map and API-integration summary

---

## File to User Story Map

| File path | Functional Requirements |
|---|---|
| code/frontend/package.json | FR-1; FR-4; FR-5; FR-6; FR-7; FR-8; FR-10; FR-12; FR-13; FR-14; FR-15; FR-16; NFR-5 |
| code/frontend/.env.example | NFR-5 — The UI must be responsive and usable (local-dev wiring to Backend API) |
| code/frontend/.gitignore | NFR-5 |
| code/frontend/vite.config.js | NFR-5 — The UI must be responsive and usable on common desktop viewport widths |
| code/frontend/tailwind.config.js | NFR-5 — The UI must be responsive and usable on common desktop viewport widths |
| code/frontend/postcss.config.js | NFR-5 |
| code/frontend/index.html | NFR-5 |
| code/frontend/src/main.jsx | NFR-5 |
| code/frontend/src/index.css | NFR-5 — The UI must be responsive and usable on common desktop viewport widths |
| code/frontend/src/App.jsx | FR-1; FR-4 — Role-based rendering of protected routes/views |
| code/frontend/src/api/apiClient.js | FR-1 — Login/registration forms; NFR-4 — Basic input validation (error envelope parsing) |
| code/frontend/src/context/AuthContext.jsx | FR-1 — Login/registration forms; FR-4 — Role-based rendering of protected routes/views |
| code/frontend/src/routes/ProtectedRoute.jsx | FR-4 — Role-based rendering of protected routes/views |
| code/frontend/src/utils/validators.js | NFR-4 — Basic input validation on both frontend and backend |
| code/frontend/src/utils/dateUtils.js | FR-10 — Employee: leave request submission form |
| code/frontend/src/components/common/StatusBadge.jsx | FR-12 — Employee: "my requests" status/history view; FR-14 — Manager: all-requests list view |
| code/frontend/src/components/common/EmptyState.jsx | FR-5; FR-12; FR-14 |
| code/frontend/src/components/common/Spinner.jsx | FR-5; FR-12; FR-14 |
| code/frontend/src/components/common/ErrorBanner.jsx | NFR-4 — Basic input validation on both frontend and backend |
| code/frontend/tests/api/apiClient.test.js | FR-1; NFR-4 |
| code/frontend/tests/utils/validators.test.js | NFR-4 |
| code/frontend/tests/routes/ProtectedRoute.test.jsx | FR-4 |
| code/frontend/tests/components/common/StatusBadge.test.jsx | FR-12; FR-14 |
| code/frontend/src/pages/LoginPage.jsx | FR-1 — Login/registration forms |
| code/frontend/src/pages/RegisterPage.jsx | FR-1 — Login/registration forms |
| code/frontend/src/components/layout/NavBar.jsx | FR-4 — Role-based rendering of protected routes/views |
| code/frontend/src/components/layout/ProtectedLayout.jsx | FR-4 — Role-based rendering of protected routes/views |
| code/frontend/src/pages/AdminUsersPage.jsx | FR-5 — Admin: user list screen |
| code/frontend/src/components/admin/UserList.jsx | FR-5 — Admin: user list screen; FR-8 — Admin: deactivate user action |
| code/frontend/src/components/admin/UserFormModal.jsx | FR-6 — Admin: create user form; FR-7 — Admin: edit user form |
| code/frontend/src/pages/MyRequestsPage.jsx | FR-10 — Employee: leave request submission form; FR-12 — Employee: "my requests" status/history view |
| code/frontend/src/components/employee/LeaveRequestForm.jsx | FR-10 — Employee: leave request submission form |
| code/frontend/src/components/employee/MyRequestsList.jsx | FR-12 — Employee: "my requests" status/history view; FR-13 — Employee: read-only view of submitted requests |
| code/frontend/src/pages/AllRequestsPage.jsx | FR-14 — Manager: all-requests list view |
| code/frontend/src/components/manager/AllRequestsList.jsx | FR-14 — Manager: all-requests list view |
| code/frontend/src/components/manager/ApproveRejectControl.jsx | FR-15 — Manager: approve/reject actions; FR-16 — Manager: optional comment field |
| code/frontend/tests/components/admin/UserFormModal.test.jsx | FR-6; FR-7 |
| code/frontend/tests/components/employee/LeaveRequestForm.test.jsx | FR-10 |
| code/frontend/tests/components/manager/ApproveRejectControl.test.jsx | FR-15; FR-16 |
| code/frontend/README.md | FR-1; FR-4; FR-5; FR-6; FR-7; FR-8; FR-10; FR-12; FR-13; FR-14; FR-15; FR-16 |

**Self-check**: 36 planned `code/` files in Steps 1–3 == 36 rows above (excluding the one `artifacts/build/...` documentation row, which is not a `code/` file).
