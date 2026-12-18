# Component Methods
Business rules are detailed in Functional Design.

## auth
- `hash_password(plain: str) -> str`
- `verify_password(plain: str, hashed: str) -> bool`
- `login(username: str, password: str) -> {token, user}`
- `get_current_user(token) -> User` (FastAPI dependency)
- `require_role(role: str)` (dependency factory)

## leave
- `count_working_days(start: date, end: date) -> int`
- `create_request(user, start, end, reason) -> LeaveRequest`
- `has_overlap(user_id, start, end) -> bool`
- `cancel_request(user, request_id) -> LeaveRequest`

## approvals
- `list_pending(manager) -> list[LeaveRequest]`
- `decide(manager, request_id, decision: "approved"|"rejected", comment: str|None) -> LeaveRequest`

## balance
- `get_balance(user_id) -> {allowance, used, remaining}`

## history
- `list_requests(user_id, status: str|None) -> list[LeaveRequest]`

## db
- `get_conn() -> sqlite3.Connection`
- `init_db()` / `seed_demo_data()`
