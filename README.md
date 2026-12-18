# Leaf Leave: Leave Management

A small leave management app: employees and managers sign in and land on a role-appropriate home screen. Built with FastAPI, SQLite and a plain JavaScript frontend.

## Setup

```bash
cd code
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
npm install                      # only needed for the frontend tests
```

## Run

```bash
cd code
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000. The SQLite database (`leave.db`) is created and seeded on first start. Set `LEAVE_DB_PATH` to use a different file.

Demo accounts:

| Role | Username | Password |
|---|---|---|
| Employee | `employee` | `employee123` |
| Manager | `manager` | `manager123` |

## Test

```bash
cd code
pytest            # API tests
npm test          # frontend tests (vitest)
```
