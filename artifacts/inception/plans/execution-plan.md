# Execution Plan

## What We'll Build
A Leave Management web application where employees submit leave requests, managers approve or reject them, and an admin manages user accounts and roles. The very first person to register becomes the Admin automatically.

## Key Features
- Self-registration with automatic Admin bootstrap for the first user
- Admin user management (create, edit, assign role, deactivate)
- Employee leave request submission and status tracking
- Manager approval/rejection workflow with optional comments
- Secure authentication (hashed passwords, role-based access)

## Development Approach
We'll develop this as a small full-stack system, broken into focused units (exact unit boundaries finalized in the next planning step):
1. **Backend API** — Node.js/Express service handling auth, users, and leave requests, backed by SQLite
2. **Frontend Web App** — React application providing role-specific screens for Admin, Manager, and Employee

## Success Criteria
- A working registration/login flow where the first user becomes Admin
- Admin can manage all user accounts and roles
- Employees can submit and track leave requests
- Managers can review and act on pending requests
- Clean, responsive UI reflecting each role's permissions

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)
- [x] Workspace Detection — completed — greenfield project, no existing code found
- [x] Workflow Type Selection — completed — Simple workflow selected
- [x] Requirements Analysis — completed — specs.md approved covering roles, FRs, NFRs, entities, and tech stack

### Inception
- [ ] User Stories — `inception:user_stories` — optional — three distinct personas (Admin/Manager/Employee) with different permissions and flows; writing short stories per role clarifies acceptance criteria for Build
- [x] Units Generation — `inception:units_generation` — optional — system has two natural components (backend API, React frontend) that need separate code generation, per the "multiple components → still run Units Generation" rule even at Simple depth

### Design
- [x] Application Architecture — `design:app_architecture` — required — new components needed: auth, user management, leave request handling
- [x] Functional Design — `design:functional_design` — required — business rules for approval workflow, role bootstrap, and validations need to be specified before coding
- [ ] NFR Requirements — `design:nfr_requirements` — optional — lightweight NFRs already captured directly in specs.md (hashing, JWT, local SQLite, basic validation); no dedicated NFR elicitation needed for this scope
- [ ] NFR Design — `design:nfr_design` — optional — standard practices (bcrypt, JWT, input validation) are sufficient and don't need a dedicated design pass
- [ ] Infrastructure Design — `design:infrastructure_design` — optional — runs locally with a single SQLite file; no infrastructure to design
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma connector/designs provided for this project

### Build
- [x] Code Generation — `build:code_generation` — required — generate backend and frontend code per unit
- [x] Build and Test — `build:build_and_test` — required — verify the app builds and starts correctly

### Verify
- [x] Quality Assurance — `verify:quality_assurance` — required — execute test suites and validate coverage before release

### Release
- [x] Operations — `release:operations` — optional — v1 scope is a locally-run app with no production operations requirements specified
- [x] Deployment — `release:deployment` — optional — no deployment target or hosting requirement specified in scope
