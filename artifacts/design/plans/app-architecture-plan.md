# Application Design Plan — Leave Management System

## Scope
Application Design covers the whole app (both units: Backend API, Frontend Web App), establishing component boundaries, method signatures, service orchestration, and dependency/communication patterns, before per-unit Functional Design goes into business-rule detail.

**Source inputs**: `inception/specs/specs.md`, `inception/units/unit-of-work.md`, `inception/units/unit-of-work-dependency.md`, `inception/units/unit-of-work-story-map.md`.

## Planned Artifacts
- [ ] `design/app-architecture/components.md` — component definitions + responsibilities
- [ ] `design/app-architecture/component-methods.md` — method signatures per component
- [ ] `design/app-architecture/services.md` — service orchestration layer
- [ ] `design/app-architecture/component-dependency.md` — dependency matrix + communication patterns
- [ ] `design/app-architecture/app-architecture.md` — consolidated architecture document

## Clarifying Questions

Given the Simple workflow and the already well-defined spec (single generic leave type, flat manager model, 2-unit REST split), only a couple of real architectural decisions remain open:

### Question 1 — Backend internal component granularity
How should the Backend API's internal components be organized?

A) By feature/domain — three components: **AuthComponent** (registration/login/JWT), **UserManagementComponent** (Admin CRUD + roles), **LeaveRequestComponent** (submit/list/approve/reject) — each with its own routes, service logic, and data access

B) A single flat **ApiComponent** handling everything in one layer (minimal structure, fastest to build)

C) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 2 — Service layer vs. logic-in-route-handlers
Should business logic sit in a dedicated service layer (called by thin route handlers), or live directly inside route handlers for this simple app?

A) Dedicated service layer — route handlers stay thin (parse request → call service → format response); services hold business rules and call a data-access layer for SQLite

B) Logic directly in route handlers — no separate service layer, simplest for this scope

C) Other (please describe after [Answer]: tag below)

[Answer]: A

### Question 3 — API error response format
What should the standard error response shape be across the Backend API?

A) Consistent JSON envelope: `{ "error": { "code": "...", "message": "..." } }` with appropriate HTTP status codes (400/401/403/404/409/500)

B) Plain `{ "message": "..." }` with HTTP status code only, no error code field

C) Other (please describe after [Answer]: tag below)

[Answer]: A
