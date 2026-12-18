# Code Map

## Files
```
code/requirements.txt                 # fastapi, uvicorn, pytest, httpx
code/README.md                        # run and test instructions
code/app/__init__.py
code/app/main.py                      # FastAPI app factory, registers routers, mounts static
code/app/db/__init__.py
code/app/db/database.py               # sqlite connection, init_db, seed_demo_data
code/app/auth/__init__.py
code/app/auth/service.py              # password hashing, tokens, get_current_user, require_role
code/app/auth/router.py               # /api/auth endpoints
code/app/leave/__init__.py
code/app/leave/service.py             # working days, create, overlap, cancel
code/app/leave/router.py              # /api/leave endpoints
code/app/approvals/__init__.py
code/app/approvals/service.py         # pending list, decide
code/app/approvals/router.py          # /api/approvals endpoints
code/app/balance/__init__.py
code/app/balance/service.py           # balance computation
code/app/history/__init__.py
code/app/history/router.py            # history listing (uses leave table)
code/app/static/index.html            # app shell, login page
code/app/static/tokens.css            # design tokens (shared)
code/app/static/styles.css            # component styles using tokens
code/app/static/app.js                # API client, routing, pages
code/tests/test_auth_api.py
code/tests/test_leave_api.py
code/tests/test_approvals_api.py
code/tests/test_balance_history_api.py
```

## Data
- users: id INTEGER PK, username TEXT UNIQUE, password_hash TEXT, full_name TEXT, role TEXT ('employee'|'manager'), manager_id INTEGER NULL FK users.id, annual_allowance INTEGER DEFAULT 20
- tokens: token TEXT PK, user_id INTEGER FK, created_at TEXT
- leave_requests: id INTEGER PK, user_id INTEGER FK, start_date TEXT, end_date TEXT, days INTEGER, reason TEXT, status TEXT ('pending'|'approved'|'rejected'|'cancelled'), manager_comment TEXT NULL, created_at TEXT, decided_at TEXT NULL

## API
- POST /api/auth/login  body {username, password} -> 200 {token, user:{id, username, full_name, role}}; 401 {detail}
- GET /api/auth/me -> 200 {id, username, full_name, role}
- POST /api/leave  body {start_date, end_date, reason} -> 201 {id, start_date, end_date, days, reason, status, manager_comment, created_at}; 400/409 {detail}
- POST /api/leave/{id}/cancel -> 200 {leave request}; 400/403/404 {detail}
- GET /api/leave?status= -> 200 [leave request]  (own requests, newest first)
- GET /api/balance -> 200 {allowance, used, remaining}
- GET /api/approvals/pending  (manager) -> 200 [{leave request, employee_name}]
- POST /api/approvals/{id}/decision  (manager) body {decision: "approved"|"rejected", comment?: str} -> 200 {leave request}; 400/403/404 {detail}

## Conventions
- JSON snake_case; dates ISO 8601 (YYYY-MM-DD); timestamps ISO 8601 UTC
- Errors as `{detail: str}`; 401 unauthenticated, 403 wrong role
- Status values lowercase; all endpoints except login require bearer token
- Frontend uses tokens from tokens.css only
