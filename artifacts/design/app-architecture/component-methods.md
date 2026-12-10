# Component Methods

Business rules are detailed in Functional Design.

## Repository
- `init_db() -> None` create table if missing
- `add(item: dict) -> int` insert, return id
- `get(item_id: int) -> FoodItem | None`
- `list(q: str | None, category: str | None, sort: str, order: str) -> list[FoodItem]`
- `update(item_id: int, item: dict) -> bool`
- `delete(item_id: int) -> bool`

## Food Service
- `create_item(data: dict) -> FoodItem` validate then add; raises `ValidationError`
- `update_item(item_id: int, data: dict) -> FoodItem` raises `ValidationError` / `NotFound`
- `delete_item(item_id: int) -> None` raises `NotFound`
- `get_item(item_id: int) -> FoodItem` raises `NotFound`
- `list_items(q, category, status, sort, order) -> list[FoodItem]` each with computed `status`
- `compute_status(expiry_date: str | None, today: date) -> str` returns `expired | expiring_soon | fresh`
- `dashboard_summary() -> dict` returns `{total, expiring_soon, expired}`

## Web Layer
- `GET /` dashboard + list page; `GET /items/new`, `POST /items`; `GET /items/<id>/edit`, `POST /items/<id>`; `POST /items/<id>/delete`
- JSON API under `/api/items` (see code-map.md)
