# Unit Test Execution — Task Manager

## Backend API (`code/backend/`)

### 1. Execute All Unit Tests
```bash
cd code/backend
npm install   # if not already done
npm test
```
This runs `jest --runInBand` (serialized, since several tests share one test database
connection). `tests/setupEnv.js` (a Jest `setupFiles` entry) populates dummy env vars
(`JWT_SECRET`, etc.) before any test module loads, so these tests do not depend on a local
`.env` file being present.

**What's covered as pure unit tests** (no real DB required — these mock the data-access layer):
- `passwordHasher` — bcrypt hash/verify (BR-02, BR-05)
- `tokenService` — JWT issue/verify, 1-hour expiry (BR-06, BR-07)
- `authMiddleware`, `roleMiddleware` — token verification and admin gating
- `adminSeeder` — idempotent seed behavior (BR-15)
- Controller unit tests (`authController`, `taskController`, `adminController`) — business
  rule branches (BR-01 through BR-14) with the data-access layer mocked

**Note**: the 3 Supertest-based files (`auth`, `task ownership`, `admin/zero-admin`) under
`code/backend/tests/` are integration tests, not unit tests — they exercise the real Express
app against a real database. See `integration-test-instructions.md` for how to run those;
running plain `npm test` executes all test files in `tests/` together (Jest doesn't
distinguish the two by default here), so a reachable test database is required for the full
`npm test` run to pass, not just for the unit-only subset.

### 2. Review Test Results
- **Expected**: all test suites pass, 0 failures
- **Test Coverage**: run `npx jest --coverage` for a coverage summary printed to the console
  (no separate coverage tool is configured — Jest's built-in `--coverage` flag is sufficient
  for this project's scope)
- **Test Report Location**: console output; add `--coverage` for `coverage/lcov-report/index.html`

### 3. Fix Failing Tests
1. Review the failing assertion and file/line in the Jest output
2. Cross-check the business rule it's testing in
   `artifacts/design/backend-api/functional-design/business-rules.md`
3. Fix the implementation (not the test) unless the test itself is factually wrong
4. Rerun `npm test` until all pass

---

## Frontend Web App (`code/frontend/`)

### 1. Execute All Unit Tests
```bash
cd code/frontend
npm install   # if not already done
npm test
```
This runs `react-scripts test --watchAll=false` (Jest + React Testing Library), executing
all 9 test files: the API client, `AuthContext`, every page (login, register, dashboard,
admin), and the admin user list component. These tests mock `apiClient` calls — no backend
needs to be running for the frontend's own unit tests.

### 2. Review Test Results
- **Expected**: all test suites pass, 0 failures
- **Test Coverage**: `npm test -- --coverage --watchAll=false` prints a coverage table
- **Test Report Location**: console output; `coverage/lcov-report/index.html` with `--coverage`

### 3. Fix Failing Tests
1. Review the failing assertion in the Jest/RTL output (often a missing `data-testid` or an
   async `await screen.findBy...` race)
2. Fix the component or the test, whichever is factually wrong against
   `artifacts/design/backend-api/docs/api-reference.md` (the real API contract both units
   were verified against during Code Generation)
3. Rerun `npm test` until all pass
