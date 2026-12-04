# Application Design Plan — Task Manager Web App

**Scope**: Whole-app component/service architecture spanning the 2 approved units (Backend API, Frontend Web App), per `inception/units/unit-of-work.md`.

## Plan Checklist

- [ ] Generate `components.md` — component definitions and high-level responsibilities (backend + frontend)
- [ ] Generate `component-methods.md` — method signatures per component (business rules detailed later in Functional Design)
- [ ] Generate `services.md` — service definitions and orchestration patterns
- [ ] Generate `component-dependency.md` — dependency relationships and communication patterns
- [ ] Generate `app-architecture.md` — consolidated architecture document
- [ ] Validate design completeness and consistency against `specs.md` and the unit-of-work artifacts

## Clarifying Questions

Please fill in the `[Answer]:` tag for each question below.

### Question 1 — Backend code organization
How should the Backend API's components be organized/layered?

A) Layered: routes → controllers → services → data-access/repository layer (clear separation of concerns)

B) Simpler 2-layer: routes/controllers directly use a data-access module, no separate service layer

C) Single-file-per-resource (e.g. one `tasks.js`, one `users.js` handling everything for that resource)

D) Other (please describe after [Answer]: tag below)

[Answer]: B) Simpler 2-layer: routes/controllers directly use a data-access module, no separate service layer

### Question 2 — Database access approach
What should the backend use to talk to PostgreSQL?

A) Lightweight ORM (e.g. Prisma) — schema-first, type-safe queries

B) Traditional ORM (e.g. Sequelize) — model classes with built-in migrations

C) Raw SQL via the `pg` driver with hand-written queries (no ORM)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Lightweight ORM (e.g. Prisma) — schema-first, type-safe queries

### Question 3 — Frontend state management
How should the Frontend Web App manage auth/session and task state?

A) React Context + hooks (built-in, no extra dependency) — appropriate for this app's size

B) A dedicated state library (e.g. Redux or Zustand)

C) Local component state only, re-fetching from the API as needed (no global store)

D) Other (please describe after [Answer]: tag below)

[Answer]: A) React Context + hooks (built-in, no extra dependency) — appropriate for this app's size

### Question 4 — Component/service dependency style
How should components communicate within each unit?

A) Direct synchronous function calls between layers (standard request/response flow) — no messaging/event system needed for an app this size

B) Introduce an internal event-emitter/pub-sub pattern between components

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Direct synchronous function calls between layers (standard request/response flow) — no messaging/event system needed for an app this size

### Question 5 — Overall architectural style
What architectural style should the consolidated design follow?

A) Simple layered monolith per unit (backend: layered REST API; frontend: component-based SPA) — matches the Simple workflow scope and the 2-unit decomposition already approved

B) Hexagonal/ports-and-adapters architecture (more abstraction, better for complex domains)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Simple layered monolith per unit (backend: layered REST API; frontend: component-based SPA) — matches the Simple workflow scope and the 2-unit decomposition already approved
