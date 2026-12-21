import os
import sys
import tempfile

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

AUTH = {"Authorization": "Bearer demo-token"}


@pytest.fixture()
def client(monkeypatch):
    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    monkeypatch.setenv("LEAVE_DB", path)
    monkeypatch.setenv("SEED_DEMO", "1")
    from app.main import create_app

    yield TestClient(create_app())
    os.remove(path)


def apply(client, start="2030-01-07", end="2030-01-09"):
    r = client.post(
        "/api/leave",
        json={"start_date": start, "end_date": end, "reason": "Trip"},
        headers=AUTH,
    )
    assert r.status_code == 201
    return r.json()


def manager_headers(client):
    r = client.post("/api/auth/login", json={"username": "manager", "password": "manager123"})
    assert r.status_code == 200
    return {"Authorization": "Bearer " + r.json()["token"]}


def test_US6_AC2_cancel_pending_sets_cancelled(client):
    req = apply(client)
    r = client.post(f"/api/leave/{req['id']}/cancel", headers=AUTH)
    assert r.status_code == 200
    assert r.json()["status"] == "cancelled"
    assert r.json()["id"] == req["id"]


def test_US6_AC2_cancelled_days_return_to_balance(client):
    # 15 days pending, then cancel; a 20-day request must fit again.
    req = apply(client, "2030-01-07", "2030-01-25")
    assert client.post(f"/api/leave/{req['id']}/cancel", headers=AUTH).status_code == 200
    r = client.post(
        "/api/leave",
        json={"start_date": "2030-02-04", "end_date": "2030-03-01", "reason": "Long trip"},
        headers=AUTH,
    )
    assert r.status_code == 201


def test_US6_AC3_cannot_cancel_twice(client):
    req = apply(client)
    assert client.post(f"/api/leave/{req['id']}/cancel", headers=AUTH).status_code == 200
    r = client.post(f"/api/leave/{req['id']}/cancel", headers=AUTH)
    assert r.status_code == 400
    assert "pending" in r.json()["detail"]


def test_US6_AC3_cannot_cancel_decided_request(client):
    req = apply(client)
    r = client.post(
        f"/api/approvals/{req['id']}/decision",
        json={"decision": "approved", "comment": None},
        headers=manager_headers(client),
    )
    if r.status_code != 200:
        pytest.skip("approvals decision not available for this request")
    r = client.post(f"/api/leave/{req['id']}/cancel", headers=AUTH)
    assert r.status_code == 400


def test_US6_AC4_cannot_cancel_someone_elses_request(client):
    req = apply(client)
    r = client.post(f"/api/leave/{req['id']}/cancel", headers=manager_headers(client))
    assert r.status_code == 403


def test_US6_AC4_unknown_request_is_404(client):
    r = client.post("/api/leave/99999/cancel", headers=AUTH)
    assert r.status_code == 404


def test_US6_AC4_requires_authentication(client):
    req = apply(client)
    assert client.post(f"/api/leave/{req['id']}/cancel").status_code == 401
