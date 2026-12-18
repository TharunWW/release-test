import os
import sqlite3

import pytest
from fastapi.testclient import TestClient


@pytest.fixture()
def env(tmp_path, monkeypatch):
    monkeypatch.setenv("LEAVE_DB", str(tmp_path / "test.db"))
    from app.main import create_app
    from app.auth.service import create_token

    client = TestClient(create_app())
    conn = sqlite3.connect(os.environ["LEAVE_DB"])
    ids = {r[1]: r[0] for r in conn.execute("SELECT id, username FROM users")}
    rows = [
        (ids["employee"], "2030-01-07", "2030-01-08", 2, "Old trip", "approved", "Enjoy", "2030-01-01T10:00:00Z"),
        (ids["employee"], "2030-02-04", "2030-02-04", 1, "Appointment", "rejected", "Busy week", "2030-01-02T10:00:00Z"),
        (ids["employee"], "2030-03-04", "2030-03-06", 3, "Newest", "pending", None, "2030-01-03T10:00:00Z"),
        (ids["alice"], "2030-05-06", "2030-05-07", 2, "Not mine", "approved", None, "2030-01-04T10:00:00Z"),
    ]
    conn.executemany(
        "INSERT INTO leave_requests (user_id, start_date, end_date, days, reason, status, manager_comment, created_at)"
        " VALUES (?,?,?,?,?,?,?,?)", rows)
    conn.commit()
    conn.close()
    headers = {n: {"Authorization": "Bearer " + create_token(ids[n])} for n in ("employee", "alice")}
    return {"client": client, "h": headers}


def test_US5_AC1_returns_only_own_requests_with_fields(env):
    res = env["client"].get("/api/leave", headers=env["h"]["employee"])
    assert res.status_code == 200
    items = res.json()
    assert {i["reason"] for i in items} == {"Old trip", "Appointment", "Newest"}
    assert set(items[0]) == {"id", "start_date", "end_date", "days", "reason", "status", "manager_comment", "created_at"}


def test_US5_AC2_shows_status_and_manager_comment(env):
    items = env["client"].get("/api/leave", headers=env["h"]["employee"]).json()
    by_reason = {i["reason"]: i for i in items}
    assert by_reason["Old trip"]["status"] == "approved" and by_reason["Old trip"]["manager_comment"] == "Enjoy"
    assert by_reason["Appointment"]["status"] == "rejected" and by_reason["Appointment"]["manager_comment"] == "Busy week"
    assert by_reason["Newest"]["manager_comment"] is None


def test_US5_AC3_newest_first(env):
    items = env["client"].get("/api/leave", headers=env["h"]["employee"]).json()
    assert [i["reason"] for i in items] == ["Newest", "Appointment", "Old trip"]


def test_US5_AC4_filter_by_status(env):
    res = env["client"].get("/api/leave?status=approved", headers=env["h"]["employee"])
    assert res.status_code == 200
    assert [i["reason"] for i in res.json()] == ["Old trip"]
    assert env["client"].get("/api/leave?status=cancelled", headers=env["h"]["employee"]).json() == []


def test_US5_AC4_invalid_status_is_422(env):
    res = env["client"].get("/api/leave?status=bogus", headers=env["h"]["employee"])
    assert res.status_code == 422
    assert "detail" in res.json()


def test_US5_requires_auth(env):
    assert env["client"].get("/api/leave").status_code == 401
