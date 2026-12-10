# Component Methods

Business rules are detailed in Functional Design.

## MemberService
- `create_member(data: dict) -> Member` - register a member
- `get_member(id: int) -> Member`
- `update_member(id: int, data: dict) -> Member`
- `deactivate_member(id: int) -> None`
- `list_members(query: str | None) -> list[Member]` - list/search by name, email, phone
- `assign_plan(member_id: int, plan_id: int, start_date: date) -> Member` - computes end date

## PlanService
- `create_plan(data: dict) -> Plan`
- `get_plan(id: int) -> Plan`
- `update_plan(id: int, data: dict) -> Plan`
- `deactivate_plan(id: int) -> None`
- `list_plans(include_inactive: bool) -> list[Plan]`

## CheckInService
- `check_in(member_id: int, at: datetime | None) -> CheckInResult` - result includes allowed/warning status and reason
- `history_by_member(member_id: int) -> list[CheckIn]`
- `history_by_day(day: date) -> list[CheckIn]`

## Repository
- CRUD and query methods per table (members, plans, checkins).

## Validation
- `validate_member(data) -> list[str]`, `validate_plan(data) -> list[str]` - return error messages.
