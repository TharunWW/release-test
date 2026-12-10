# Code Map

## Files
```
requirements.txt                 # flask, pytest
run.py                           # entry point: python run.py (port 5000)
app/__init__.py                  # create_app(config) factory, wires repo/service, registers blueprint
app/models.py                    # FoodItem dataclass, CATEGORIES, UNITS, SOON_DAYS
app/repository.py                # SQLite repository (FoodRepository)
app/service.py                   # FoodService, ValidationError, NotFound
app/routes.py                    # blueprint: HTML pages and /api/items JSON endpoints
app/templates/base.html          # layout, nav, flash messages
app/templates/index.html         # dashboard cards, search/filter/sort bar, item table, empty state
app/templates/form.html          # add/edit form with inline errors
app/static/style.css             # design system: type scale, colors, buttons, badges
tests/conftest.py                # temp-db app and client fixtures
tests/test_service.py            # validation, status, summary tests
tests/test_api.py                # API and page route tests
README.md                        # run and test instructions
.gitignore
```

## Data
- `food_items: id INTEGER PK AUTOINCREMENT, name TEXT NOT NULL, quantity REAL NOT NULL, unit TEXT NOT NULL, category TEXT NOT NULL, expiry_date TEXT NOT NULL (YYYY-MM-DD), notes TEXT, created_at TEXT NOT NULL`

## API
- `GET /api/items?q=&category=&status=&sort=&order=` -> 200 `[{id, name, quantity, unit, category, expiry_date, notes, created_at, status}]` (sort in name|category|expiry_date, order asc|desc)
- `POST /api/items` body `{name, quantity, unit, category, expiry_date, notes?}` -> 201 item; 400 `{detail, errors:{field:msg}}`
- `GET /api/items/{id}` -> 200 item; 404 `{detail}`
- `PUT /api/items/{id}` body same as POST -> 200 item; 400/404
- `DELETE /api/items/{id}` -> 204; 404
- `GET /api/summary` -> 200 `{total, expiring_soon, expired}`

Pages: `GET /`, `GET /items/new`, `POST /items`, `GET /items/<id>/edit`, `POST /items/<id>`, `POST /items/<id>/delete`

## Conventions
- JSON snake_case; dates ISO 8601 (`YYYY-MM-DD`); status values `expired | expiring_soon | fresh`
- Errors as `{detail}` (plus `errors` for validation)
- Database path via config `DATABASE` (default `food.db`)
