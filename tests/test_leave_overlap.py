import os
import sqlite3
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

    c = TestClient(create_app())
    c.db_path = path
    yield c
    os.remove(path)


def post(client, start, end):
    return client.post(
        "/api/leave",
        json={"start_date": start, "end_date": end, "reason": "Trip"},
        headers=AUTH,
    )


def insert(client, user_id, start, end, status):
    conn = sqlite3.connect(client.db_path)
    conn.execute(
        "INSERT INTO leave_requests (user_id, start_date, end_date, days, reason, status) "
        "VALUES (?, ?, ?, 1, 'x', ?)",
        (user_id, start, end, status),
    )
    conn.commit()
    conn.close()


def employee_id(client):
    conn = sqlite3.connect(client.db_path)
    uid = conn.execute("SELECT id FROM users WHERE username='employee'").fetchone()[0]
    conn.close()
    return uid


def test_US7_AC1_pending_overlap_rejected_with_dates(client):
    assert post(client, "2030-01-07", "2030-01-11").status_code == 201
    r = post(client, "2030-01-09", "2030-01-15")
    assert r.status_code == 409
    msg = r.json()["detail"]["overlap"]
    assert "pending" in msg and "2030-01-07" in msg and "2030-01-11" in msg


def test_US7_AC1_approved_overlap_rejected(client):
    insert(client, employee_id(client), "2030-02-04", "2030-02-08", "approved")
    r = post(client, "2030-02-06", "2030-02-06")
    assert r.status_code == 409
    assert "approved" in r.json()["detail"]["overlap"]


def test_US7_AC1_boundary_day_overlaps(client):
    assert post(client, "2030-01-07", "2030-01-11").status_code == 201
    assert post(client, "2030-01-11", "2030-01-14").status_code == 409
    assert post(client, "2030-01-03", "2030-01-07").status_code == 409


def test_US7_AC1_contained_and_containing_ranges(client):
    assert post(client, "2030-01-07", "2030-01-18").status_code == 201
    assert post(client, "2030-01-09", "2030-01-10").status_code == 409
    assert post(client, "2030-01-02", "2030-01-31").status_code == 409


def test_US7_AC1_other_users_requests_ignored(client):
    conn = sqlite3.connect(client.db_path)
    other = conn.execute("SELECT id FROM users WHERE username='manager'").fetchone()[0]
    conn.close()
    insert(client, other, "2030-03-04", "2030-03-08", "approved")
    assert post(client, "2030-03-04", "2030-03-08").status_code == 201


def test_US7_AC2_rejected_overlap_allowed(client):
    insert(client, employee_id(client), "2030-04-01", "2030-04-05", "rejected")
    assert post(client, "2030-04-01", "2030-04-05").status_code == 201


def test_US7_AC2_cancelled_overlap_allowed(client):
    insert(client, employee_id(client), "2030-05-06", "2030-05-10", "cancelled")
    assert post(client, "2030-05-07", "2030-05-08").status_code == 201


def test_US7_AC3_adjacent_ranges_accepted(client):
    assert post(client, "2030-06-10", "2030-06-12").status_code == 201
    assert post(client, "2030-06-07", "2030-06-09").status_code == 201  # day before
    assert post(client, "2030-06-13", "2030-06-14").status_code == 201  # day after
