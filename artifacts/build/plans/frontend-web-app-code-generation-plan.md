# Code Generation Plan — Frontend Web App Unit

**Unit**: Frontend Web App (`code/frontend/`)
**Stories covered**: US-01 through US-10 (frontend side of every story, per `unit-of-work-story-map.md`)
**Dependencies**: Backend API unit (consumed over REST/JSON via `REACT_APP_API_BASE_URL`) — generated after the Backend API unit so API calls are written against its real, already-implemented routes (not a guessed contract).

**Technology** (per approved Application Design / Infrastructure Design):
- React (Create React App / `react-scripts`) — chosen specifically so the `REACT_APP_API_BASE_URL` env var convention already fixed in `infrastructure-design.md` works natively with no extra config
- React Router for page/route navigation, React Context (`AuthContext`) for auth/session state (per Q3=A)
- Tailwind CSS (via PostCSS, CRA-compatible) for the Enterprise UI Baseline — a deliberate type scale, spacing system, color system, interactive states, and designed empty/loading/error states
- Testing: Jest + React Testing Library (bundled with `react-scripts`)

**Source inputs used**: `app-architecture.md`, `components.md`, `component-methods.md`, `component-dependency.md`, `infrastructure-design.md` + `deployment-architecture.md` (Frontend Web App unit), `business-logic-model.md`/`business-rules.md` (for exact API contract — request/response shapes, status codes, error shape), `stories.md`, `personas.md`.

---

## Step 1: Foundation — project scaffold, styling system, API client, auth context, route guards

- [ ] `code/frontend/package.json` — dependencies (react, react-dom, react-router-dom, react-scripts), devDependencies (tailwindcss, postcss, autoprefixer), scripts (`start`, `build`, `test`)
- [ ] `code/frontend/.env.example` — documents `REACT_APP_API_BASE_URL`
- [ ] `code/frontend/.gitignore` — `node_modules/`, `build/`, `.env`
- [ ] `code/frontend/public/index.html`
- [ ] `code/frontend/tailwind.config.js` — design tokens: brand/primary color, neutral scale, semantic success/warning/error/info colors, type scale
- [ ] `code/frontend/postcss.config.js`
- [ ] `code/frontend/src/index.css` — Tailwind directives + base typography/spacing
- [ ] `code/frontend/src/index.js` — React root render
- [ ] `code/frontend/src/App.js` — router shell, mounts `AuthProvider`, defines all routes
- [ ] `code/frontend/src/api/apiClient.js` — `get/post/put/del`, attaches auth header, centralizes error parsing (`{ error: { message } }` shape from backend)
- [ ] `code/frontend/src/context/AuthContext.js` — `login`, `register`, `logout`, persists token/role (`localStorage`)
- [ ] `code/frontend/src/components/routing/ProtectedRoute.js` — redirects unauthenticated users to `/login`
- [ ] `code/frontend/src/components/routing/RoleGuard.js` — redirects non-admin users away from `/admin`
- [ ] `code/frontend/src/components/layout/NavBar.js` — shows current user/role, logout action, link to Admin Panel when role is admin
- [ ] `code/frontend/src/components/common/Spinner.js` — loading state
- [ ] `code/frontend/src/components/common/EmptyState.js` — designed empty-state (icon + message)
- [ ] `code/frontend/src/components/common/ErrorBanner.js` — designed error-state presentation
- [ ] `code/frontend/src/components/common/ConfirmDialog.js` — confirmation modal (used by task delete and admin user delete)
- [ ] `code/frontend/tests/apiClient.test.js`
- [ ] `code/frontend/tests/AuthContext.test.js`

## Step 2: Auth pages & Task management (US-01–US-06)

- [ ] `code/frontend/src/pages/LoginPage.js` — US-02 form, inline validation, generic error display
- [ ] `code/frontend/src/pages/RegisterPage.js` — US-01 form, inline validation, duplicate-email error display
- [ ] `code/frontend/src/pages/TaskDashboardPage.js` — US-03–US-06 host page: loads own tasks, hosts `TaskForm` + `TaskList`
- [ ] `code/frontend/src/components/tasks/TaskList.js` — US-04, renders `EmptyState` when empty
- [ ] `code/frontend/src/components/tasks/TaskItem.js` — single task row/card, edit + delete actions
- [ ] `code/frontend/src/components/tasks/TaskForm.js` — US-03/US-05 create+edit form (title required ≤100, description optional ≤1000)
- [ ] `code/frontend/tests/LoginPage.test.js`
- [ ] `code/frontend/tests/RegisterPage.test.js`
- [ ] `code/frontend/tests/TaskDashboardPage.test.js`
- [ ] `code/frontend/tests/TaskForm.test.js`

## Step 3: Admin panel (US-07–US-10)

- [ ] `code/frontend/src/pages/AdminPanelPage.js` — only reachable via `RoleGuard`; hosts `UserList` + `AllTasksList`
- [ ] `code/frontend/src/components/admin/UserList.js` — US-07 list, US-09 role-change control, US-10 delete-user action (with `ConfirmDialog`)
- [ ] `code/frontend/src/components/admin/AllTasksList.js` — US-08 list, shows owner per task
- [ ] `code/frontend/tests/AdminPanelPage.test.js`
- [ ] `code/frontend/tests/UserList.test.js`

## Step 4: Documentation

- [ ] `code/frontend/README.md` — setup, env vars, scripts, page/route summary
- [ ] `artifacts/build/frontend-web-app/docs/ui-overview.md` — screen-by-screen summary with the design-baseline decisions applied (type scale, color system, states)

---

## File to User Story Map

| File path | User stories |
|-----------|--------------|
| code/frontend/package.json | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/.env.example | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/.gitignore | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/public/index.html | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/tailwind.config.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/postcss.config.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/src/index.css | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/src/index.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/src/App.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/src/api/apiClient.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/src/context/AuthContext.js | US-01: Register; US-02: Login |
| code/frontend/src/components/routing/ProtectedRoute.js | US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/src/components/routing/RoleGuard.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/src/components/layout/NavBar.js | US-02: Login; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/src/components/common/Spinner.js | US-04: View My Tasks; US-07: View All Users; US-08: View All Tasks |
| code/frontend/src/components/common/EmptyState.js | US-04: View My Tasks |
| code/frontend/src/components/common/ErrorBanner.js | US-01: Register; US-02: Login; US-03: Create Task; US-05: Edit My Task |
| code/frontend/src/components/common/ConfirmDialog.js | US-06: Delete My Task; US-10: Delete User |
| code/frontend/tests/apiClient.test.js | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/tests/AuthContext.test.js | US-01: Register; US-02: Login |
| code/frontend/src/pages/LoginPage.js | US-02: Login |
| code/frontend/src/pages/RegisterPage.js | US-01: Register |
| code/frontend/src/pages/TaskDashboardPage.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task |
| code/frontend/src/components/tasks/TaskList.js | US-04: View My Tasks |
| code/frontend/src/components/tasks/TaskItem.js | US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task |
| code/frontend/src/components/tasks/TaskForm.js | US-03: Create Task; US-05: Edit My Task |
| code/frontend/tests/LoginPage.test.js | US-02: Login |
| code/frontend/tests/RegisterPage.test.js | US-01: Register |
| code/frontend/tests/TaskDashboardPage.test.js | US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task |
| code/frontend/tests/TaskForm.test.js | US-03: Create Task; US-05: Edit My Task |
| code/frontend/src/pages/AdminPanelPage.js | US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| code/frontend/src/components/admin/UserList.js | US-07: View All Users; US-09: Change User Role; US-10: Delete User |
| code/frontend/src/components/admin/AllTasksList.js | US-08: View All Tasks |
| code/frontend/tests/AdminPanelPage.test.js | US-07: View All Users; US-08: View All Tasks |
| code/frontend/tests/UserList.test.js | US-07: View All Users; US-09: Change User Role; US-10: Delete User |
| code/frontend/README.md | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |
| artifacts/build/frontend-web-app/docs/ui-overview.md | US-01: Register; US-02: Login; US-03: Create Task; US-04: View My Tasks; US-05: Edit My Task; US-06: Delete My Task; US-07: View All Users; US-08: View All Tasks; US-09: Change User Role; US-10: Delete User |

**Self-check**: 36 planned `code/`+docs files above == 36 rows in this map. ✅
