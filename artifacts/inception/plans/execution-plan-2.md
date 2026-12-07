# Execution Plan (Version 2)

## What We'll Build
A simple full-stack Task Manager web app (React, Node/Express, PostgreSQL) where users manage their own tasks and a seeded Admin oversees all users and tasks. **Version 2 adds a per-task feedback system**: any logged-in user can give a 1-5 star rating on a task they can view (one entry per user per task, editable), and admins can view all feedback in a read-only list (task, user, rating, date). Deployed to AWS with a live URL (v2 deployment pending; v1 deployment on hold).

## Key Features
- Email + password registration and login
- Role-based access: User and Admin
- User: create, edit, delete, view own tasks (title + description)
- Admin: view all users, view all tasks, change user roles, delete users
- **v2: Per-task star rating (1-5), one per user per task, editable by its author**
- **v2: Admin read-only feedback list; feedback cascades on task/user deletion**
- Seeded admin account (admin@test.com), password generated at Release
- Deployed live with a public URL

## Development Approach
Still 2 units, both extended for v2:
1. **Backend API** — existing auth, task CRUD and admin operations, plus a Feedback model/table, upsert and read-own endpoints, an admin list-all-feedback endpoint, and cascade deletes.
2. **Frontend Web App** — existing login/register, task dashboard and admin panel, plus a star-rating control on tasks and an admin feedback view.

## Success Criteria
- All v1 criteria still hold
- Users can rate any task they can view and edit their rating; resubmitting never creates a duplicate
- Ratings outside 1-5 or non-integers are rejected server-side
- Admins can view all feedback; regular users cannot
- Deleting a task or user removes related feedback
- v2 is deployed, including the feedback schema sync

## Workflow Selection

> Checked = include (EXECUTE). Unchecked = skip.

### Inception (completed)
- [x] Workspace Detection — completed — greenfield project confirmed
- [x] Workflow Type Selection — completed — Simple workflow selected
- [x] Requirements Analysis — completed — specs-2.md approved with v2 clarifying answers

### Inception
- [x] User Stories — `inception:user_stories` — optional — new feedback stories for User and Admin personas with acceptance criteria
- [x] Units Generation — `inception:units_generation` — optional — re-confirm the two-unit decomposition and map new stories to both units

### Design
- [x] Application Architecture — `design:app_architecture` — required — new Feedback component, endpoints and UI components
- [x] Functional Design — `design:functional_design` — required — feedback upsert, access rules (rate only viewable tasks), cascade behavior
- [ ] NFR Requirements — `design:nfr_requirements` — optional — covered by specs-2.md validation and authorization notes
- [ ] NFR Design — `design:nfr_design` — optional — no new NFR patterns needed
- [x] Infrastructure Design — `design:infrastructure_design` — optional — re-check only for the new feedback table/schema sync; no new infrastructure expected
- [ ] Figma Designs — `design:figma_designs` — optional — no Figma assets provided

### Build
- [x] Code Generation — `build:code_generation` — required — add feedback to backend and frontend
- [x] Build and Test — `build:build_and_test` — required — build, boot, and exercise the feedback read/write flows

### Verify
- [x] Quality Assurance — `verify:quality_assurance` — required — run tests for new and existing behavior

### Release
- [x] Operations — `release:operations` — optional — minimal; schema sync for the feedback table
- [x] Deployment — `release:deployment` — required — deploy v2 once complete (v1 deployment on hold)
