# Component Dependencies

| Component | Depends on |
|---|---|
| auth | db |
| leave | auth, balance, db |
| approvals | auth, balance, db |
| balance | db |
| history | auth, db |
| frontend | HTTP API only |

No circular dependencies. `balance` and `db` are leaf components.

## Communication
Synchronous in-process function calls; frontend to backend via JSON over HTTP with `Authorization: Bearer <token>`.

## Data flow
```
Browser (static JS) --JSON/HTTP--> Router --> Service --> SQLite
```
