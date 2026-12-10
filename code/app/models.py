"""Domain constants and the FoodItem model."""
from dataclasses import dataclass, asdict
from datetime import date

UNITS = ["pcs", "g", "kg", "ml", "l", "pack"]
CATEGORIES = ["Dairy", "Meat", "Seafood", "Produce", "Bakery", "Frozen",
              "Pantry", "Beverages", "Other"]
STATUSES = ["expired", "expiring_soon", "fresh"]
SOON_DAYS = 3


def compute_status(expiry: date, today: date | None = None) -> str:
    """BR-S: derive status from the expiry date."""
    today = today or date.today()
    days = (expiry - today).days
    if days < 0:
        return "expired"
    if days <= SOON_DAYS:
        return "expiring_soon"
    return "fresh"


@dataclass
class FoodItem:
    id: int | None
    name: str
    quantity: float
    unit: str
    category: str
    expiry_date: str  # YYYY-MM-DD
    notes: str = ""
    created_at: str = ""

    @property
    def status(self) -> str:
        return compute_status(date.fromisoformat(self.expiry_date))

    def to_dict(self) -> dict:
        data = asdict(self)
        data["status"] = self.status
        return data
