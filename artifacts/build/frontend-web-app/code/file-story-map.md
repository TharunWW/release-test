# Frontend Web App — File to User Story Map

See the full per-file breakdown in the approved
`artifacts/build/plans/frontend-web-app-code-generation-plan.md` (identical content,
all 36 originally planned files were created as listed there).

**Discovered during generation** (added to the map, not in the original plan):

| File | Reason | Stories |
|---|---|---|
| `code/frontend/src/setupTests.js` | react-scripts auto-loads this to register jest-dom matchers (`toBeInTheDocument`, etc.) used by every test file | All (US-01–US-10) |
| `code/frontend/tests/setupTests.js` | Mirrors the above for clarity alongside the other `tests/*.test.js` files | All (US-01–US-10) |

**Self-check**: 36 planned files (per the approved plan) + 2 discovered setup files = 38
files, all present under `code/frontend/`. ✅
