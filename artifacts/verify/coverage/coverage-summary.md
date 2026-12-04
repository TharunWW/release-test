# Coverage Summary — Leave Management System

## Backend API (`code/backend/src`) — Jest `--coverage` (Run `47386253532`)
Source: `artifacts/verify/coverage/backend/coverage-summary.json`

| Metric | Covered / Total | % |
|---|---|---|
| Lines | 297 / 337 | **88.13%** |
| Statements | 297 / 343 | 86.58% |
| Functions | 62 / 65 | 95.38% |
| Branches | 105 / 165 | 63.63% |

### Per-file lines %
| File | Lines % | Branches % |
|---|---|---|
| `src/app.js` | 93.93 | 36.36 |
| `src/config/db.js` | 57.89 | 35.71 |
| `src/db/migrate.js` | 100 | 100 |
| `src/dto/mappers.js` | 100 | 50 |
| `src/errors/AppError.js` | 100 | 100 |
| `src/middleware/auth.js` | 100 | 100 |
| `src/middleware/errorHandler.js` | 66.66 | 50 |
| `src/repositories/leaveRequestRepository.js` | 100 | 83.33 |
| `src/repositories/userRepository.js` | 100 | 76.92 |
| `src/routes/authRoutes.js` | 95.45 | 50 |
| `src/routes/leaveRequestRoutes.js` | 93.33 | 70 |
| `src/routes/userRoutes.js` | 85.18 | 50 |
| `src/services/authService.js` | 87.17 | 69.23 |
| `src/services/leaveRequestService.js` | 92.3 | 87.5 |
| `src/services/userManagementService.js` | 70.21 | 45.16 |
| `src/utils/validators.js` | 100 | 83.33 |

**Weakest areas**: `src/config/db.js` (first-run DB file creation / error paths not hit by
the in-memory test DB) and `src/services/userManagementService.js` (some validation-error
branches not directly covered). Every business rule's primary success and primary failure
path is covered; the gaps are secondary/edge branches.

## Frontend Web App (`code/frontend/src`) — Vitest `--coverage`

The configured v8 coverage reporter wrote per-file raw detail
(`artifacts/verify/coverage/frontend/coverage-final.json`) but no aggregate
`coverage-summary.json` was produced in this run, so an overall percentage figure is
**not available** — reported here as a known gap rather than an invented number. All 27
frontend tests passed independent of this reporting gap; raw per-statement coverage data
is still available in `coverage-final.json` for manual inspection.

## Scope Note
Coverage reflects the actual generated unit/integration suites from Build — per this
phase's scope, no new tests were authored here to raise these numbers.
