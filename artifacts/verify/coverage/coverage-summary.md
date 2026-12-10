# Coverage Summary — Food Management App

**Line coverage**: **83.3%** (244 / 293 lines)
**Tool**: pytest-cov · **Source**: `artifacts/verify/coverage/coverage.json` from pipeline run 48517584844
**Generated**: 2026-12-10T09:44:12Z · **HTML report**: [index.html](html/index.html)

## Per-file coverage

| File | Lines | Covered | Miss | Coverage |
|---|---:|---:|---:|---:|
| `app/__init__.py` | 12 | 12 | 0 | 100.0% |
| `app/models.py` | 31 | 31 | 0 | 100.0% |
| `app/repository.py` | 72 | 66 | 6 | 91.7% |
| `app/routes.py` | 90 | 51 | 39 | 56.7% ⚠️ |
| `app/service.py` | 88 | 84 | 4 | 95.5% |
| **Total** | **293** | **244** | **49** | **83.3%** |

## Coverage gaps

| File | Coverage | Uncovered lines | Notes |
|---|---:|---|---|
| `app/routes.py` | 56.7% | 47, 69, 75–76, 79–80, 87–94, 96, 102–115, 117–120, 126–131 | The HTML routes (index page, add, edit and delete forms) and the form context helper aren't exercised. The tests cover the JSON API only. |
| `app/repository.py` | 91.7% | 49, 52, 59, 78, 103, 114 | Error and rollback branches and a few not-found paths. |
| `app/service.py` | 95.5% | 34, 53, 59, 86 | A few validation edge branches and one update not-found path. |

Only `app/routes.py` is below 80%. Overall coverage meets the 80% target from the unit test instructions.
