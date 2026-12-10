# Gym Membership System

Simple staff-facing web app (Flask + SQLite) for member registration, membership plans and check-ins.

## Run
```
pip install -r requirements.txt
python run.py          # http://127.0.0.1:5000
```
Env vars: `GYM_DB_PATH` (default `gym.db`), `SECRET_KEY`.

## Test
```
pytest
```

## Rules
- Plan end date = start date + duration days (inclusive); assigning a plan replaces the current one.
- Deactivated plans cannot be newly assigned but stay valid for existing members.
- Check-in is blocked for inactive members and for missing, upcoming or expired plans; several check-ins per day are allowed.
- Membership status is computed from dates when read.
