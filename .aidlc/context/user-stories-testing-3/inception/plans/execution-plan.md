# Execution Plan

## What We'll Build
A simple web-based leave management system where employees apply for leave and track their balance and history, and managers approve or reject their team's requests.

## Key Features
- Login with role-based screens (Employee, Manager)
- Apply for leave with working-day calculation, balance check and overlap blocking
- Manager approve/reject with optional comment
- Leave balance (20 days/year) and request history with status chips
- Cancel own pending requests

## Development Approach
We'll develop this as a single unit:
1. **Leave Management App** — FastAPI backend with SQLite, serving a polished HTML/CSS/JS frontend

## Success Criteria
- Employees can submit, view and cancel leave requests
- Managers can approve or reject requests and balances update correctly
- Working app with seeded demo data, tests, and run instructions

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)
- [x] Workspace Detection — completed — greenfield project
- [x] Workflow Type Selection — completed — Simple
- [x] Requirements Analysis — completed — specs approved

### Inception
- [x] User Stories — `inception:user_stories` — optional — two personas (Employee, Manager) with user-facing workflows and acceptance criteria
- [x] Units Generation — `inception:units_generation` — optional — single simple unit (one backend serving the frontend), no decomposition needed

### Design
- [x] Application Architecture — `design:app_architecture` — required — define backend modules, data model and frontend structure (minimal depth)
- [x] Functional Design — `design:functional_design` — required — leave day calculation, balance, overlap and approval rules (concise)
- [ ] NFR Requirements — `design:nfr_requirements` — optional — standard practices sufficient for a small team app
- [ ] NFR Design — `design:nfr_design` — optional — standard practices sufficient
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — local SQLite app, no cloud infrastructure
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma designs required

### Build
- [x] Code Generation — `build:code_generation` — required — implement the application
- [x] Build and Test — `build:build_and_test` — required — build and test instructions

### Verify
- [x] Final Verify — `verify:quality_assurance` — optional — run the full test suite on the merged code

### Release
- [x] Operations — `release:operations` — optional — deployment plan and scripts
- [x] Deployment — `release:deployment` — optional — deployment execution
