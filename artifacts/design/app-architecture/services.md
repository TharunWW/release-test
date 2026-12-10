# Services

## FoodService
- Single service orchestrating all use cases (add, list/search/filter/sort, edit, delete, dashboard).
- Owns validation (required name, quantity >= 0, valid ISO date) and status computation.
- Stateless; receives the repository via constructor so tests can use a temporary database.
- Raises `ValidationError` (with field -> message map) and `NotFound`; the web layer converts them to form errors (page routes) or `400`/`404` JSON `{detail}` (API routes).
