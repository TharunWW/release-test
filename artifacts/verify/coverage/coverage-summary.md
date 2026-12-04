# Coverage Summary — Task Manager

Coverage was collected by each unit's own Jest run against the real generated code (no stubs),
with the backend's integration suites running against a live PostgreSQL 16 container.
Raw machine-readable coverage (`coverage-final.json`, `coverage-summary.json`, `lcov.info`,
HTML report) is committed under `artifacts/verify/coverage/backend/` and
`artifacts/verify/coverage/frontend/`.

## Backend API — `code/backend/src`

| Metric | Covered / Total | % |
|---|---|---|
| Lines | 247 / 277 | 89.16% |
| Statements | 248 / 280 | 88.57% |
| Branches | 86 / 109 | 78.89% |
| Functions | 26 / 43 | 60.46% |

**Strong coverage** (90–100% lines): `app.js`, controllers (`adminController.js`,
`authController.js`, `taskController.js`), `authMiddleware.js`, `roleMiddleware.js`,
all route files, `adminSeeder.js`, `passwordHasher.js`, `tokenService.js`, `prismaClient.js`.

**Coverage gap — data access layer**: `userDataAccess.js` (20% lines) and
`taskDataAccess.js` (22% lines) show low direct coverage. This is a reporting artifact of
how coverage is instrumented, not a sign the logic is unexercised: the integration suites
(`Auth API`, `Tasks API`, `Admin API`, all running against the real Postgres container) do
exercise these modules end-to-end for every call they make, but Prisma's generated query
methods are what's actually invoked at runtime, and much of the data-access module's own
line coverage comes from branches (e.g. the case-insensitive email lookup helper, optional
filters) that no current test path triggers directly. **This is a genuine coverage gap**:
no test asserts behavior for `userDataAccess`'s helper branches in isolation. Recorded here
per this phase's honesty requirement, not fixed — fixing it means authoring new tests,
which is out of scope for Verify.

**Function coverage (60.46%)** is lower than line coverage because several small,
rarely-invoked exported helpers (e.g. a couple of data-access convenience wrappers) are
never called by the currently-generated test suite, even though the request paths that use
the module overall are tested.

## Frontend Web App — `code/frontend/src`

| Metric | Covered / Total | % |
|---|---|---|
| Lines | 163 / 240 | 67.91% |
| Statements | 165 / 243 | 67.9% |
| Branches | 73 / 126 | 57.93% |
| Functions | 43 / 66 | 65.15% |

**Strong coverage** (100% lines): `LoginPage.js`, `RegisterPage.js`, `TaskList.js`,
`EmptyState.js`, `ErrorBanner.js`, `Spinner.js`, `ConfirmDialog.js`.

**Coverage gaps — honestly reported, not fixed in this phase**:
- `App.js` / `index.js` (0%) — the root app shell and entry point are not exercised by any
  test; every test renders an individual page/component directly inside `MemoryRouter`
  rather than mounting the real `App.js` router tree.
- `components/routing/ProtectedRoute.js` and `RoleGuard.js` (0%) — no test currently renders
  through the real route guards (auth redirect / role redirect behavior is therefore
  untested, even though the components exist and compile cleanly).
- `components/layout/NavBar.js` (0%) — never rendered by any test.
- `components/admin/AllTasksList.js` (0%) — `AdminPanelPage.test.js` only exercises the
  default "Users" tab; the "All Tasks" tab (which renders `AllTasksList`) is never clicked
  in the test, so US-08's own component has no direct test coverage despite the page that
  hosts it being tested.
- `pages/AdminPanelPage.js` (56.66%) and `pages/TaskDashboardPage.js` (43.24%) — only the
  initial-load/empty-state paths are tested; edit/delete/role-change interaction branches on
  these two pages are not exercised by the current suite.

None of these gaps indicate a build or integration defect — the build compiles clean and
every path that *is* tested passes — but they are real gaps in what the generated test
suite actually proves, and are reported here rather than silently presented as full coverage.
