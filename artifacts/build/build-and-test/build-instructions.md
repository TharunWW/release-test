# Build Instructions

Prerequisites: Python 3.10+.

1. `cd code && python -m venv .venv && source .venv/bin/activate`
2. `pip install -r requirements.txt`
3. Compile check: `python -m compileall src run.py`
4. Start: `python run.py` (http://127.0.0.1:5000). Single unit, so no cross-unit wiring; env `GYM_DB_PATH` overrides the SQLite file.

## Smoke check (exercise real flows, not just boot)
- `POST /plans/new` (name, duration_days, price) -> plan created
- `POST /members/new` (name, email) -> member created
- `POST /members/1/assign` (plan_id=1) -> plan assigned
- `POST /members/1/checkin` -> "Check-in recorded"
- `GET /members`, `/plans`, `/checkins` -> 200
