# Test Results Summary — Leave Management System

**Pipeline**: `aidlc-verify-leave-mgmt-system-9fb09` | **Final Run**: `47386253532` (passed)
**Prior Run**: `47385788389` (failed — defect found and fixed; see `verification-report.md`)

## Backend API (`code/backend/`) — Jest + Supertest
Source: `artifacts/verify/test-results-backend.xml`

| Test Suite | Tests | Passed | Failed |
|---|---|---|---|
| Leave request routes | 8 | 8 | 0 |
| leaveRequestService | 9 | 9 | 0 |
| User management routes | 6 | 6 | 0 |
| authService | 7 | 7 | 0 |
| Auth routes | 7 | 7 | 0 |
| userRepository | 7 | 7 | 0 |
| leaveRequestRepository | 5 | 5 | 0 |
| verifyToken / requireRole middleware | 6 | 6 | 0 |
| userManagementService | 6 | 6 | 0 |
| **Total** | **61** | **61** | **0** |

## Frontend Web App (`code/frontend/`) — Vitest + Testing Library
Source: `artifacts/verify/test-results-frontend.xml`

| Test Suite | Tests | Passed | Failed |
|---|---|---|---|
| apiClient | 4 | 4 | 0 |
| ProtectedRoute | 3 | 3 | 0 |
| validators | 8 | 8 | 0 |
| UserFormModal | 3 | 3 | 0 |
| StatusBadge | 3 | 3 | 0 |
| LeaveRequestForm | 3 | 3 | 0 |
| ApproveRejectControl | 3 | 3 | 0 |
| **Total** | **27** | **27** | **0** |

*Note*: `LeaveRequestForm` and `ApproveRejectControl` logged non-fatal React `act(...)`
warnings in stderr (test-harness timing notices, not assertion failures); both suites
still passed 3/3.

## Build Check
- `npm run build` (frontend production build): ✅ succeeded, no errors.

## Integration Scenarios (real backend process + live HTTP)
| # | Scenario | Result |
|---|---|---|
| — | Auth gate check (`GET /api/auth/me` unauthenticated → 401) | ✅ Passed |
| 1 | First-user-becomes-Admin bootstrap (FR-2/FR-3) | ✅ Passed |
| 2 | Role-based authorization — Admin creates Manager (201); Employee forbidden (403) | ✅ Passed |
| 3 | Full leave-request lifecycle: submit → approve → re-approve returns 409 (FR-11/13/14/17) | ✅ Passed |
| 4 | Deactivation preserves history (FR-9) | ✅ Passed |

## Overall
- **Total automated tests**: 88 (61 backend + 27 frontend) — **88 passed, 0 failed**
- **Integration scenarios**: 5/5 passed (including the auth-gate check)
- **Build**: passed
- **Verdict**: ✅ All suites green on the final run
