# Leaf Leave: Leave Management

A small leave management app: employees and managers sign in and land on a role-appropriate home screen. Managers also get a Team approvals page to approve or reject their direct reports' pending requests. Built with FastAPI, SQLite and a plain JavaScript frontend.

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

Open http://localhost:8000. The SQLite database (`leave.db`) is created and seeded on first start. Set `LEAVE_DB_PATH` (or `LEAVE_DB`) to use a different file.

Demo accounts:

| Role | Username | Password |
|---|---|---|
| Employee | `employee` | `employee123` |
| Manager | `manager` | `manager123` |

Team demo data (password `demo1234`) used by the approvals page:

| Username | Role | Reports to |
|---|---|---|
| `senior` | manager | none |
| `maya` | manager | senior |
| `omar` | manager | senior |
| `alice`, `bob` | employee | maya |
| `carol` | employee | omar |

The Team approvals page uses the login session token (falling back to a bearer token in `localStorage` key `token`).

## Test

```bash
cd code
pytest            # API tests
npm test          # frontend tests (vitest)
```
