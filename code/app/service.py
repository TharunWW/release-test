"""Business logic: validation, listing, summary (BR-V, BR-L, BR-M, BR-O)."""
import math
from datetime import date

from .models import CATEGORIES, STATUSES, UNITS, FoodItem
from .repository import FoodRepository

SORT_FIELDS = ["name", "category", "expiry_date"]


class ValidationError(Exception):
    def __init__(self, errors: dict):
        super().__init__("Validation failed")
        self.errors = errors


class NotFound(Exception):
    pass


def validate(data: dict) -> dict:
    """Return cleaned fields or raise ValidationError with per-field messages."""
    errors: dict = {}
    data = data or {}

    name = str(data.get("name") or "").strip()
    if not name or len(name) > 100:
        errors["name"] = "Name is required." if not name else "Name must be 100 characters or fewer."

    quantity = None
    raw_q = data.get("quantity")
    try:
        if isinstance(raw_q, bool) or raw_q is None or str(raw_q).strip() == "":
            raise ValueError
        quantity = float(raw_q)
        if math.isnan(quantity) or math.isinf(quantity) or quantity < 0:
            raise ValueError
    except (TypeError, ValueError):
        errors["quantity"] = "Quantity must be a number of 0 or more."

    unit = str(data.get("unit") or "").strip()
    if unit not in UNITS:
        errors["unit"] = "Choose a valid unit."

    category = str(data.get("category") or "").strip()
    if category not in CATEGORIES:
        errors["category"] = "Choose a valid category."

    expiry = str(data.get("expiry_date") or "").strip()
    try:
        date.fromisoformat(expiry)
        if len(expiry) != 10:
            raise ValueError
    except ValueError:
        errors["expiry_date"] = "Enter a valid date."

    notes = str(data.get("notes") or "").strip()
    if len(notes) > 500:
        errors["notes"] = "Notes must be 500 characters or fewer."

    if errors:
        raise ValidationError(errors)
    return {"name": name, "quantity": quantity, "unit": unit,
            "category": category, "expiry_date": expiry, "notes": notes}


class FoodService:
    def __init__(self, repo: FoodRepository):
        self.repo = repo

    def create(self, data: dict) -> FoodItem:
        c = validate(data)
        return self.repo.add(FoodItem(id=None, **c))

    def get(self, item_id: int) -> FoodItem:
        item = self.repo.get(item_id)
        if item is None:
            raise NotFound(f"Item {item_id} not found")
        return item

    def update(self, item_id: int, data: dict) -> FoodItem:
        self.get(item_id)
        c = validate(data)
        updated = self.repo.update(FoodItem(id=item_id, **c))
        if updated is None:
            raise NotFound(f"Item {item_id} not found")
        return updated

    def delete(self, item_id: int) -> None:
        if not self.repo.delete(item_id):
            raise NotFound(f"Item {item_id} not found")

    def list_items(self, q: str = "", category: str = "", status: str = "",
                   sort: str = "expiry_date", order: str = "asc") -> list[FoodItem]:
        items = self.repo.list_all()
        q = (q or "").strip().lower()
        if q:
            items = [i for i in items if q in i.name.lower()]
        if category:
            items = [i for i in items if i.category == category]
        if status in STATUSES:
            items = [i for i in items if i.status == status]
        if sort not in SORT_FIELDS:
            sort = "expiry_date"
        reverse = order == "desc"

        def key(i: FoodItem):
            value = getattr(i, sort)
            return value.lower() if sort in ("name", "category") else value

        # Stable sort on id first gives a deterministic tie-breaker.
        items.sort(key=lambda i: i.id)
        items.sort(key=key, reverse=reverse)
        return items

    def summary(self) -> dict:
        items = self.repo.list_all()
        return {
            "total": len(items),
            "expired": sum(1 for i in items if i.status == "expired"),
            "expiring_soon": sum(1 for i in items if i.status == "expiring_soon"),
        }
