# Build and Test Summary

Instructions only. Nothing has been executed in this phase. Execution happens in Verify.

## Build
- **Tool**: pip and Python 3.10+, with `python -m compileall` as the compile check
- **Install**: `pip install -r requirements.txt` from `code/`
- **Run**: `python run.py` serves http://127.0.0.1:5000

## Tests
| Suite | Command | Status |
|---|---|---|
| Unit | `pytest tests/test_service.py` | Not run (Verify) |
| Integration (API) | `pytest tests/test_api.py` | Not run (Verify) |
| Full + coverage | `pytest tests/ --cov=app` | Not run (Verify) |
| Performance | quick curl timing check | Optional |
| Contract, security, e2e | N/A for this single local unit | N/A |

## Primary flow to exercise (Verify)
Start the server, POST an item, GET the list, GET `/api/summary`, GET `/`. This touches the repository, the service and the templates for real.

## Local wiring
One process serves both the UI and the API, so there are no cross-unit ports or proxies to reconcile.

## Next
Final Verification runs the suites on the code.
