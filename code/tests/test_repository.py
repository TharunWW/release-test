import sqlite3

import pytest

from src import repository as repo


def test_member_roundtrip(conn):
    mid = repo.create_member(conn, "Ann", "ann@x.com", "123")
    m = repo.get_member(conn, mid)
    assert m["name"] == "Ann" and m["status"] == "ACTIVE" and m["plan_id"] is None


def test_email_unique_case_insensitive(conn):
    repo.create_member(conn, "Ann", "ann@x.com")
    with pytest.raises(sqlite3.IntegrityError):
        repo.create_member(conn, "Ann2", "ANN@x.com")


def test_plan_and_assignment(conn):
    mid = repo.create_member(conn, "Ann", "ann@x.com")
    pid = repo.create_plan(conn, "Monthly", 30, 40.0)
    repo.assign_plan(conn, mid, pid, "2025-01-01", "2025-01-31")
    m = repo.get_member(conn, mid)
    assert m["plan_name"] == "Monthly" and m["plan_end_date"] == "2025-01-31"


def test_list_plans_active_only(conn):
    a = repo.create_plan(conn, "A", 30, 1)
    repo.create_plan(conn, "B", 30, 1)
    repo.set_plan_active(conn, a, False)
    assert [p["name"] for p in repo.list_plans(conn, active_only=True)] == ["B"]


def test_search_members(conn):
    repo.create_member(conn, "Ann", "ann@x.com")
    repo.create_member(conn, "Bob", "bob@y.com")
    assert [m["name"] for m in repo.list_members(conn, "bob")] == ["Bob"]


def test_checkins_ordered_desc(conn):
    mid = repo.create_member(conn, "Ann", "ann@x.com")
    repo.add_checkin(conn, mid, "2025-01-01T10:00:00")
    repo.add_checkin(conn, mid, "2025-01-02T10:00:00")
    rows = repo.list_checkins(conn, mid)
    assert rows[0]["checked_in_at"] == "2025-01-02T10:00:00"
