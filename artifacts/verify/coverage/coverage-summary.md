# Coverage Summary

Overall line coverage: **90%** (248 of 276 statements).

| File | Statements | Covered | % |
|---|---|---|---|
| src/__init__.py | 11 | 11 | 100 |
| src/db.py | 24 | 24 | 100 |
| src/repository.py | 53 | 53 | 100 |
| src/services.py | 90 | 83 | 92 |
| src/web.py | 98 | 77 | 79 |

## Gaps
- `web.py`: the `member_status` route (activate/deactivate) is never exercised. The check-in POST error branches and parts of `member_assign` and `plan_toggle` error paths are also untested.
- `services.py`: some validation branches in `create_plan`, `set_plan_active` and `assign_plan` are untested (lines 68, 77-78, 86, 95, 101-102).

No tests were added to raise these numbers.
