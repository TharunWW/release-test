# Unit Test Execution — Leave Management System

## Backend API (`code/backend/`)

### 1. Execute All Unit Tests
```bash
cd code/backend
npm test
```
Runs Jest (`--runInBand`, since tests share the same SQLite file) against
`code/backend/tests/` — covering repositories, services (business rules: password policy,
email uniqueness, past-date rejection, role-based access, one-way status transitions,
first-user-becomes-Admin), and route-level auth/role middleware behavior via `supertest`.

### 2. Review Test Results
- **Expected**: all test suites pass, 0 failures.
- **Test Coverage**: Jest's default text summary is printed to console; no separate
  coverage tool is configured for this Simple-workflow project.
- **Test Report Location**: console output (CI also captures this as a job log — see Verify).

### 3. Fix Failing Tests
If tests fail:
1. Review the failing assertion and the business rule it maps to in
   `artifacts/design/backend-api/functional-design/business-rules.md`.
2. Fix the service/repository/middleware logic (not the test) unless the test itself
   misstates the rule.
3. Rerun `npm test` until all suites pass.

## Frontend Web App (`code/frontend/`)

### 1. Execute All Unit Tests
```bash
cd code/frontend
npm test
```
Runs Vitest (`vitest run`, jsdom environment) against `code/frontend/src/**/*.test.jsx` —
covering `UserFormModal`, `LeaveRequestForm`, and `ApproveRejectControl`, the three
components with the most business-rule-bearing logic (FE-BR1–FE-BR6).

### 2. Review Test Results
- **Expected**: all test files pass, 0 failures.
- **Test Coverage**: not separately configured; Vitest's default run summary is sufficient
  for this project's scope.
- **Test Report Location**: console output (also captured in CI — see Verify).

### 3. Fix Failing Tests
If tests fail:
1. Check whether the component's rendered output/validation still matches
   `artifacts/design/frontend-web-app/functional-design/business-rules.md`.
2. Fix the component, not the test, unless the test itself is wrong.
3. Rerun `npm test` until all test files pass.
