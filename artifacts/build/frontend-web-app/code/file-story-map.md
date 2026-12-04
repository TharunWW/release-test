# File to User Story Map — Frontend Web App Unit

(Mirrors the map in `artifacts/build/plans/frontend-web-app-code-generation-plan.md`.)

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
