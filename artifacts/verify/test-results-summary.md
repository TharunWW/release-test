# Test Results Summary — Food Management App

**Overall**: ✅ ALL TESTS PASSED (11 / 11)
**Pipeline run**: 48517584844 · **Branch**: aidlc/azure_git_hub_12-10 · **Generated**: 2026-12-10T09:44:12Z
**Source**: `test-results.xml`

## Totals by suite

| Suite / file | Tests | Passed | Failed | Skipped | Duration |
|---|---:|---:|---:|---:|---:|
| `tests/test_service.py` | 7 | 7 | 0 | 0 | 0.028 s |
| `tests/test_api.py` | 4 | 4 | 0 | 0 | 0.033 s |
| **Total** | **11** | **11** | **0** | **0** | **0.245 s** |

## Failed tests

None.

## All tests

| Test | Suite / file | Result | Time (s) |
|---|---|---|---:|
| `test_status_boundaries` | test_service | ✅ Pass | 0.001 |
| `test_validate_collects_all_errors` | test_service | ✅ Pass | 0.000 |
| `test_validate_trims_and_accepts_past_dates` | test_service | ✅ Pass | 0.000 |
| `test_create_get_update_delete` | test_service | ✅ Pass | 0.009 |
| `test_unknown_id_raises` | test_service | ✅ Pass | 0.006 |
| `test_list_filter_sort_search` | test_service | ✅ Pass | 0.006 |
| `test_summary` | test_service | ✅ Pass | 0.006 |
| `test_create_and_get` | test_api | ✅ Pass | 0.011 |
| `test_create_invalid_returns_400` | test_api | ✅ Pass | 0.006 |
| `test_update_delete_and_404` | test_api | ✅ Pass | 0.008 |
| `test_list_and_summary` | test_api | ✅ Pass | 0.008 |

## Compile / build gates

| Gate | Command | Result |
|---|---|---|
| Compile check | `python -m compileall -q app run.py` | ✅ Pass |

## Fixes applied

None.
