# Leave Management App

FastAPI + SQLite backend with a plain HTML/CSS/JS frontend.

## Setup
```
cd code
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
npm install
```

## Run
```
uvicorn app.main:app --reload --port 8000
```
Open http://localhost:8000. The database file `leave.db` is created and seeded on first start (override the path with `LEAVE_DB`).

## Demo data (seeded)
All demo accounts use the password `demo1234`.

| Username | Role | Reports to |
|---|---|---|
| `senior` | manager | none |
| `maya` | manager | senior |
| `omar` | manager | senior |
| `alice`, `bob` | employee | maya |
| `carol` | employee | omar |

Login is provided by US-1. Until then the Team approvals page reads a bearer token from `localStorage` key `token`.

## Test
```
python -m pytest tests
npm test
```
