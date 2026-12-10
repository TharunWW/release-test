from datetime import date, timedelta


def body(**over):
    d = {"name": "Milk", "quantity": 1, "unit": "l", "category": "Dairy",
         "expiry_date": (date.today() + timedelta(days=10)).isoformat(), "notes": "x"}
    d.update(over)
    return d


def test_create_and_get(client):
    r = client.post("/api/items", json=body())
    assert r.status_code == 201
    item = r.get_json()
    assert item["status"] == "fresh"
    assert client.get(f"/api/items/{item['id']}").get_json()["name"] == "Milk"


def test_create_invalid_returns_400(client):
    r = client.post("/api/items", json=body(name="", quantity="abc"))
    assert r.status_code == 400
    assert {"name", "quantity"} <= set(r.get_json()["errors"])


def test_update_delete_and_404(client):
    item = client.post("/api/items", json=body()).get_json()
    r = client.put(f"/api/items/{item['id']}", json=body(name="Cream"))
    assert r.get_json()["name"] == "Cream"
    assert client.delete(f"/api/items/{item['id']}").status_code == 204
    assert client.get(f"/api/items/{item['id']}").status_code == 404
    assert client.put("/api/items/999", json=body()).status_code == 404
    assert client.delete("/api/items/999").status_code == 404


def test_list_and_summary(client):
    client.post("/api/items", json=body(name="Beef", category="Meat",
                expiry_date=(date.today() - timedelta(days=1)).isoformat()))
    client.post("/api/items", json=body(name="Rice", category="Pantry"))
    names = [i["name"] for i in client.get("/api/items?category=Meat").get_json()]
    assert names == ["Beef"]
    assert client.get("/api/summary").get_json() == {
        "total": 2, "expired": 1, "expiring_soon": 0}
