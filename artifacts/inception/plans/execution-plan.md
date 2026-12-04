# Execution Plan

## What We'll Build
A simple, full-stack Task Manager web app where individual users can manage their own tasks (create, edit, delete, view), and a seeded Admin account can oversee all users and all tasks, change user roles, and delete users. Built with React, Node/Express, and PostgreSQL, and deployed to a live URL.

## Key Features
- Email + password registration and login
- Role-based access: User and Admin
- User: create, edit, delete, view own tasks (title + description)
- Admin: view all users, view all tasks, change user roles, delete users
- Seeded admin account (admin@test.com), initial password finalized at Release
- Deployed live with a public URL

## Development Approach
We'll develop this in 2 units:
1. **Backend API** — Node/Express REST API with PostgreSQL, handling auth (JWT), task CRUD, and admin operations (user/role/task management), plus the seeded admin account.
2. **Frontend Web App** — React single-page app providing login/register, a user task dashboard, and an admin panel (users + all tasks), consuming the Backend API.

## Success Criteria
- Users can register, log in, and fully manage their own tasks
- Admins can view/manage all users and tasks, and change roles
- Seeded admin@test.com account exists with Admin role from first run
- Application is deployed and reachable via a live URL

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip. The user can edit these selections in the UI before approving.

### Inception (completed)
- [x] Workspace Detection — completed — greenfield project confirmed
- [x] Workflow Type Selection — completed — Simple workflow selected
- [x] Requirements Analysis — completed — specs.md approved with 3 clarifying answers

### Inception
- [x] User Stories — `inception:user_stories` — optional — multiple personas (User, Admin) with distinct permissions; stories will clarify acceptance criteria for role-based access
- [x] Units Generation — `inception:units_generation` — optional — two distinct technology units (React frontend, Node/Express backend) benefit from explicit decomposition

### Design
- [x] Application Architecture — `design:app_architecture` — required — new components needed (auth, task management, admin management, React UI)
- [x] Functional Design — `design:functional_design` — required — per-unit business logic (auth rules, task ownership, admin authorization) needs definition
- [ ] NFR Requirements — `design:nfr_requirements` — optional — standard practices (bcrypt hashing, JWT, basic input validation) already captured in specs.md; sufficient for Simple-workflow scope
- [ ] NFR Design — `design:nfr_design` — optional — no advanced NFR patterns needed beyond standard auth/validation practices
- [x] Infrastructure Design — `design:infrastructure_design` — optional — deployment target (hosting platform + managed Postgres) needs to be mapped ahead of Release
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma assets provided; UI will be built to Enterprise UI Baseline directly from functional design

### Build
- [x] Code Generation — `build:code_generation` — required — generate backend and frontend code per unit
- [x] Build and Test — `build:build_and_test` — required — install deps, build, and verify both units boot and connect correctly

### Verify
- [x] Quality Assurance — `verify:quality_assurance` — required — execute test suites and validate coverage before release

### Release
- [x] Operations — `release:operations` — optional — minimal ops (env vars, DB connection, admin seed script) needed for a small app
- [x] Deployment — `release:deployment` — required — user explicitly requested the app be released with a live URL
