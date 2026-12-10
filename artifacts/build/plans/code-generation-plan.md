# Code Generation Plan — Food Management App (single unit)

**Source**: specs.md, design/app-architecture/code-map.md, functional-design (business rules, entities, frontend components).
**Stack**: Python 3, Flask, SQLite (stdlib sqlite3), Jinja templates, custom CSS, pytest.
**Stories**: none (User Stories stage skipped). Traceability is to the specification.
**Dependencies**: none. Single unit and no external services.
**Database entity**: `food_items` (see code map).

## Steps
- [x] **Step 1 — Foundation**: `requirements.txt`, `.gitignore`, `app/models.py`, `app/repository.py`, `app/__init__.py` (create_app factory), `run.py`, `tests/conftest.py`.
- [x] **Step 2 — Business logic and API**: `app/service.py` (validation, status, listing, summary), `app/routes.py` (JSON API plus HTML routes), `tests/test_service.py`, `tests/test_api.py`.
- [x] **Step 3 — Frontend, docs**: `app/templates/base.html`, `index.html`, `form.html`, `app/static/style.css` (with data-testid attributes and designed empty, error and status states), `README.md`.

## File to User Story Map

| File path | User stories |
|-----------|--------------|
| code/requirements.txt | Specification – Food management app |
| code/.gitignore | Specification – Food management app |
| code/run.py | Specification – Food management app |
| code/app/__init__.py | Specification – Food management app |
| code/app/models.py | Specification – Food management app |
| code/app/repository.py | Specification – Food management app |
| code/app/service.py | Specification – Food management app |
| code/app/routes.py | Specification – Food management app |
| code/app/templates/base.html | Specification – Food management app |
| code/app/templates/index.html | Specification – Food management app |
| code/app/templates/form.html | Specification – Food management app |
| code/app/static/style.css | Specification – Food management app |
| code/tests/conftest.py | Specification – Food management app |
| code/tests/test_service.py | Specification – Food management app |
| code/tests/test_api.py | Specification – Food management app |
| code/README.md | Specification – Food management app |
