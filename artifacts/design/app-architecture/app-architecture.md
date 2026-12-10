# Application Architecture

Single-unit Flask web app with a three-layer structure: Web Layer -> FoodService -> FoodRepository -> SQLite.

- Components: see `components.md`
- Methods: see `component-methods.md`
- Services: see `services.md`
- Dependencies: see `component-dependency.md`
- Exact files, data, API and conventions: see `code-map.md`

## Requirement Coverage
| Requirement | Where |
|---|---|
| FR-1..FR-4, FR-7 | FoodService create/update/delete/list (q) + routes |
| FR-2 filters/sort | Repository `list`, `/api/items` query params |
| FR-5 status | `compute_status` (soon = within 3 days) |
| FR-6 dashboard | `dashboard_summary`, `index.html` cards |
| NFR-1/2 | `run.py`, SQLite via `DATABASE` config |
| NFR-3 | FoodService validation, inline form errors |
| NFR-4 | `style.css`, designed states in templates |
| NFR-5 | `tests/` |
