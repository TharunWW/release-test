# Code Summary - gym-membership

Flask app (server-rendered, Bootstrap 5 styling) with layers Web (`src/web.py`) -> Services (`src/services.py`, BR-1..BR-10) -> Repository (`src/repository.py`) -> SQLite (`src/db.py`).

Covers FR-1 (members), FR-2 (plans, assignment), FR-3 (check-ins). Tests in `code/tests/` (repository, services, routes).

Notes:
- Visual self-check (rendered screenshot) was not performed; no rendering capability in this session. Verify should review the UI.
- Bootstrap and icons load from CDN.
