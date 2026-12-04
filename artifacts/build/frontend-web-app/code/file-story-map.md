# File to User Story Map — Frontend Web App

Every file generated under `code/frontend/` for this unit, and the Functional/Non-Functional
Requirements (per `inception/units/unit-of-work-story-map.md`) it implements. Matches the
approved `artifacts/build/plans/frontend-web-app-code-generation-plan.md`.

| File path | Functional Requirements |
|---|---|
| code/frontend/package.json | FR-1; FR-4; FR-5; FR-6; FR-7; FR-8; FR-10; FR-12; FR-13; FR-14; FR-15; FR-16; NFR-5 |
| code/frontend/.env.example | NFR-5 (local-dev wiring to Backend API) |
| code/frontend/.gitignore | NFR-5 |
| code/frontend/vite.config.js | NFR-5 — responsive/usable on common desktop viewport widths |
| code/frontend/tailwind.config.js | NFR-5 |
| code/frontend/postcss.config.js | NFR-5 |
| code/frontend/index.html | NFR-5 |
| code/frontend/src/main.jsx | NFR-5 |
| code/frontend/src/index.css | NFR-5 |
| code/frontend/src/App.jsx | FR-1; FR-4 — route tree + role-based rendering |
| code/frontend/src/api/apiClient.js | FR-1; NFR-4 — error envelope parsing |
| code/frontend/src/context/AuthContext.jsx | FR-1; FR-4 |
| code/frontend/src/routes/ProtectedRoute.jsx | FR-4 — role-based route guarding |
| code/frontend/src/utils/validators.js | NFR-4 — client-side validation mirrors |
| code/frontend/src/utils/dateUtils.js | FR-10 |
| code/frontend/src/components/common/StatusBadge.jsx | FR-12; FR-14 |
| code/frontend/src/components/common/EmptyState.jsx | FR-5; FR-12; FR-14 |
| code/frontend/src/components/common/Spinner.jsx | FR-5; FR-12; FR-14 |
| code/frontend/src/components/common/ErrorBanner.jsx | NFR-4 |
| code/frontend/tests/api/apiClient.test.js | FR-1; NFR-4 |
| code/frontend/tests/utils/validators.test.js | NFR-4 |
| code/frontend/tests/routes/ProtectedRoute.test.jsx | FR-4 |
| code/frontend/tests/components/common/StatusBadge.test.jsx | FR-12; FR-14 |
| code/frontend/src/components/layout/NavBar.jsx | FR-4 — role-based nav links + logout |
| code/frontend/src/components/layout/ProtectedLayout.jsx | FR-4 |
| code/frontend/src/pages/LoginPage.jsx | FR-1 — login form |
| code/frontend/src/pages/RegisterPage.jsx | FR-1 — registration form (first user becomes Admin, server-side FR-2) |
| code/frontend/src/pages/AdminUsersPage.jsx | FR-5 — Admin user list screen |
| code/frontend/src/components/admin/UserList.jsx | FR-5; FR-8 — deactivate action, FE-BR6 |
| code/frontend/src/components/admin/UserFormModal.jsx | FR-6; FR-7 — create/edit user forms |
| code/frontend/src/pages/MyRequestsPage.jsx | FR-10; FR-12 |
| code/frontend/src/components/employee/LeaveRequestForm.jsx | FR-10 — leave request submission form |
| code/frontend/src/components/employee/MyRequestsList.jsx | FR-12; FR-13 — status/history view |
| code/frontend/src/pages/AllRequestsPage.jsx | FR-14 — Manager all-requests list view |
| code/frontend/src/components/manager/AllRequestsList.jsx | FR-14 |
| code/frontend/src/components/manager/ApproveRejectControl.jsx | FR-15; FR-16 — approve/reject actions + comment |
| code/frontend/tests/components/admin/UserFormModal.test.jsx | FR-6; FR-7 |
| code/frontend/tests/components/employee/LeaveRequestForm.test.jsx | FR-10 |
| code/frontend/tests/components/manager/ApproveRejectControl.test.jsx | FR-15; FR-16 |
| code/frontend/README.md | FR-1; FR-4; FR-5; FR-6; FR-7; FR-8; FR-10; FR-12; FR-13; FR-14; FR-15; FR-16 (setup/run instructions) |

**Total**: 36 `code/` files generated, matching the approved plan's self-check count.
Supporting documentation: `artifacts/build/frontend-web-app/docs/frontend-summary.md`.
