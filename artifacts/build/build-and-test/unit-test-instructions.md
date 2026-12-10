# Unit Test Execution

## Run unit tests
```bash
cd code
pytest tests/test_service.py -v
```

## Full suite with coverage
```bash
pytest tests/ -v --cov=app --cov-report=term-missing   # needs: pip install pytest-cov
```

## Expected results
- All tests in `tests/test_service.py` pass, with 0 failures.
- Coverage target: 80% or more of `app/`.
- Tests use a temporary SQLite database from `tests/conftest.py`, so there is no shared state.

## If tests fail
1. Read the failing assertion in the pytest output.
2. Fix the code, not the test, unless the test contradicts the specification.
3. Rerun until green.
