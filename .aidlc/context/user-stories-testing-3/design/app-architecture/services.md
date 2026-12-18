# Services

Simple layered design: Router (HTTP, validation) -> Service (rules) -> db (SQL).

- **AuthService**: login, token issue/lookup, role guard.
- **LeaveService**: apply and cancel. Orchestrates working-day count, BalanceService check and overlap check, then inserts a `pending` request.
- **ApprovalService**: checks the request belongs to a direct report and is pending, sets the decision, and (on approval) re-checks balance; runs in one DB transaction.
- **BalanceService**: single source of truth for remaining days, used by LeaveService, ApprovalService and the balance endpoint.
- **HistoryService**: read-only queries.

Orchestration example (apply): router -> LeaveService.create_request -> count_working_days -> BalanceService.get_balance -> has_overlap -> insert.
