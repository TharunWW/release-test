from datetime import date, timedelta

import pytest

from app.models import compute_status
from app.service import FoodService, NotFound, ValidationError, validate


def day(offset):
    return (date.today() + timedelta(days=offset)).isoformat()


def payload(**over):
    base = {"name": "Milk", "quantity": 2, "unit": "l", "category": "Dairy",
            "expiry_date": day(10), "notes": ""}
    base.update(over)
    return base


@pytest.fixture
def svc(repo):
    return FoodService(repo)


def test_status_boundaries():
    today = date.today()
    assert compute_status(today - timedelta(days=1)) == "expired"
    assert compute_status(today) == "expiring_soon"
    assert compute_status(today + timedelta(days=3)) == "expiring_soon"
    assert compute_status(today + timedelta(days=4)) == "fresh"


def test_validate_collects_all_errors():
    with pytest.raises(ValidationError) as exc:
        validate({"name": " ", "quantity": "-1", "unit": "x",
                  "category": "y", "expiry_date": "nope"})
    assert set(exc.value.errors) == {"name", "quantity", "unit", "category", "expiry_date"}


def test_validate_trims_and_accepts_past_dates():
    c = validate(payload(name="  Eggs ", expiry_date=day(-5)))
    assert c["name"] == "Eggs"


def test_create_get_update_delete(svc):
    item = svc.create(payload())
    assert svc.get(item.id).name == "Milk"
    upd = svc.update(item.id, payload(name="Oat milk", quantity=3))
    assert upd.name == "Oat milk" and upd.created_at == item.created_at
    svc.delete(item.id)
    with pytest.raises(NotFound):
        svc.get(item.id)


def test_unknown_id_raises(svc):
    with pytest.raises(NotFound):
        svc.update(99, payload())
    with pytest.raises(NotFound):
        svc.delete(99)


def test_list_filter_sort_search(svc):
    svc.create(payload(name="Yogurt", expiry_date=day(2)))
    svc.create(payload(name="Beef", category="Meat", expiry_date=day(-1)))
    svc.create(payload(name="Rice", category="Pantry", expiry_date=day(100)))
    assert [i.name for i in svc.list_items()] == ["Beef", "Yogurt", "Rice"]
    assert [i.name for i in svc.list_items(q="YOG")] == ["Yogurt"]
    assert [i.name for i in svc.list_items(category="Meat")] == ["Beef"]
    assert [i.name for i in svc.list_items(status="expiring_soon")] == ["Yogurt"]
    assert [i.name for i in svc.list_items(sort="name")] == ["Beef", "Rice", "Yogurt"]
    assert [i.name for i in svc.list_items(sort="bogus", order="desc")][0] == "Rice"
    assert svc.list_items(category="Nope") == []


def test_summary(svc):
    svc.create(payload(expiry_date=day(-2)))
    svc.create(payload(expiry_date=day(1)))
    svc.create(payload(expiry_date=day(30)))
    assert svc.summary() == {"total": 3, "expired": 1, "expiring_soon": 1}
