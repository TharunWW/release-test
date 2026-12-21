import os
import sqlite3
import sys
import tempfile

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

AUTH = {"Authorization": "Bearer demo-token"}


@pytest.fixture()
def env(monkeypatch):
    fd, path = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    monkeypatch.setenv("LEAVE_DB", path)
    monkeypatch.setenv("SEED_DEMO", "1")
    from app.main import create_app

    yield TestClient(create_app()), path
    os.remove(path)


def add_request(path, days, status):
    conn = sqlite3.connect(path)
    uid = conn.execute("SELECT id FROM users WHERE username='employee'").fetchone()[0]
    conn.execute(
        "INSERT INTO leave_requests (user_id, start_date, end_date, days, reason, status) "
        "VALUES (?, '2030-06-03', '2030-06-07', ?, 'x', ?)",
        (uid, days, status),
    )
    conn.commit()
    conn.close()


def test_US4_AC1_new_employee_has_full_allowance(env):
    client, _ = env
    r = client.get("/api/balance", headers=AUTH)
    assert r.status_code == 200
    assert r.json() == {"allowance": 20, "used": 0, "remaining": 20}


def test_US4_AC2_only_approved_days_deduct(env):
    client, path = env
    add_request(path, 5, "approved")
    add_request(path, 4, "pending")
    add_request(path, 3, "rejected")
    add_request(path, 2, "cancelled")
    r = client.get("/api/balance", headers=AUTH)
    assert r.json() == {"allowance": 20, "used": 5, "remaining": 15}


def test_US4_AC3_requires_authentication(env):
    client, _ = env
    assert client.get("/api/balance").status_code == 401
