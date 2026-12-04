# Functional Design Plan — Frontend Web App

## Scope
Detailed, technology-agnostic business logic and UI structure for the Frontend Web App unit: `AuthUI`, `AdminUI`, `EmployeeUI`, `ManagerUI`, and the shared `ApiClientComponent`, building on `app-architecture.md` and `components.md`/`component-methods.md`.

## Planned Steps
- [ ] Define component hierarchy, props, and state for each screen
- [ ] Define user interaction flows (login, registration, leave submission, approval)
- [ ] Define form validation rules (client-side, mirroring backend rules)
- [ ] Define the styling approach that Build must follow for every screen
- [ ] Resolve the clarifying questions below before finalizing

## Clarifying Questions

### Question 1
Which styling approach should the Frontend Web App use for all screens (per the Enterprise UI Baseline — no unstyled HTML)?

A) Tailwind CSS utility framework (recommended — fast, consistent, modern)

B) Material UI (MUI) component library

C) Bootstrap + a small custom stylesheet

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Tailwind CSS utility framework (recommended — fast, consistent, modern)

### Question 2
How should start/end dates be entered in the leave request form?

A) Native HTML5 `<input type="date">` (simplest, no extra dependency)

B) A dedicated date-picker library component (e.g. react-datepicker)

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Native HTML5 `<input type="date">` (simplest, no extra dependency)

### Question 3
Should the Admin user list and Manager leave request list include pagination in this version?

A) No pagination in v1 — show the full list (simple app, small expected scale)

B) Add basic client-side pagination / page-size limiting

C) Other (please describe after [Answer]: tag below)

[Answer]: A) No pagination in v1 — show the full list (simple app, small expected scale)
