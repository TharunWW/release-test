# Unit Test Instructions

From `code/`: `pytest -v`

- `tests/test_repository.py`: SQL layer, uniqueness, ordering.
- `tests/test_services.py`: BR-1..BR-9 (validation, inclusive end date, plan replacement, deactivated plans, check-in blocking).
- `tests/test_web.py`: routes, empty states, error messages.

Expected: all tests pass. Coverage: `pytest --cov=src` (needs `pip install pytest-cov`).
