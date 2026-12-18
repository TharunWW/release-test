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


def post(client, **over):
    body = {"start_date": "2030-01-07", "end_date": "2030-01-09", "reason": "Trip"}
    body.update(over)
    return client.post("/api/leave", json=body, headers=AUTH)


def test_US2_AC1_valid_request_is_pending_with_days(client):
    r = post(client)
    assert r.status_code == 201
    assert r.json()["status"] == "pending"
    assert r.json()["days"] == 3


def test_US2_AC1_weekends_excluded(client):
    # Mon 2030-01-07 .. Mon 2030-01-14 => 6 working days
    r = post(client, end_date="2030-01-14")
    assert r.json()["days"] == 6


def test_US2_AC2_requires_authentication(client):
    r = client.post("/api/leave", json={})
    assert r.status_code == 401


def test_US2_AC3_missing_fields_rejected(client):
    r = client.post("/api/leave", json={}, headers=AUTH)
    assert r.status_code == 422
    assert set(r.json()["detail"]) == {"start_date", "end_date", "reason"}


def test_US2_AC3_end_before_start_rejected(client):
    r = post(client, start_date="2030-01-10", end_date="2030-01-08")
    assert r.status_code == 422
    assert "end_date" in r.json()["detail"]


def test_US2_AC4_insufficient_balance_rejected(client):
    r = post(client, start_date="2030-01-07", end_date="2030-03-29")  # ~60 working days
    assert r.status_code == 422
    assert "balance" in r.json()["detail"]


def test_US2_AC5_pending_counts_toward_balance(client):
    assert post(client, start_date="2030-01-07", end_date="2030-01-25").status_code == 201  # 15 days
    r = post(client, start_date="2030-02-04", end_date="2030-02-15")  # 10 days > 5 left
    assert r.status_code == 422
    assert "balance" in r.json()["detail"]
