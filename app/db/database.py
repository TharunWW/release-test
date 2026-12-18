import os
import sqlite3
from datetime import datetime, timezone

DEFAULT_DB = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "leave.db")

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('employee', 'manager')),
    manager_id INTEGER NULL REFERENCES users(id),
    annual_allowance INTEGER NOT NULL DEFAULT 20
);
CREATE TABLE IF NOT EXISTS tokens (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS leave_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    days INTEGER NOT NULL,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    manager_comment TEXT NULL,
    created_at TEXT NOT NULL,
    decided_at TEXT NULL
);
"""


def utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def get_conn() -> sqlite3.Connection:
    """New connection per call; the path is read at call time so tests can override it."""
    conn = sqlite3.connect(os.environ.get("LEAVE_DB", DEFAULT_DB), isolation_level=None)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db() -> None:
    conn = get_conn()
    try:
        conn.executescript(SCHEMA)
    finally:
        conn.close()


def seed_demo_data() -> None:
    """Idempotent demo seed: one senior manager, two managers, three employees, some pending requests."""
    from app.auth.service import hash_password

    conn = get_conn()
    try:
        if conn.execute("SELECT COUNT(*) FROM users").fetchone()[0] > 0:
            return
        pw = hash_password("demo1234")

        def add_user(username, full_name, role, manager_id):
            cur = conn.execute(
                "INSERT INTO users (username, password_hash, full_name, role, manager_id) VALUES (?,?,?,?,?)",
                (username, pw, full_name, role, manager_id),
            )
            return cur.lastrowid

        senior = add_user("senior", "Sam Senior", "manager", None)
        maya = add_user("maya", "Maya Manager", "manager", senior)
        omar = add_user("omar", "Omar Manager", "manager", senior)
        alice = add_user("alice", "Alice Employee", "employee", maya)
        bob = add_user("bob", "Bob Employee", "employee", maya)
        carol = add_user("carol", "Carol Employee", "employee", omar)

        now = utc_now()
        demo = [
            (alice, "2030-03-04", "2030-03-06", 3, "Family trip"),
            (bob, "2030-04-08", "2030-04-08", 1, "Dentist appointment"),
            (carol, "2030-05-13", "2030-05-17", 5, "Holiday"),
        ]
        for uid, start, end, days, reason in demo:
            conn.execute(
                "INSERT INTO leave_requests (user_id, start_date, end_date, days, reason, status, created_at)"
                " VALUES (?,?,?,?,?, 'pending', ?)",
                (uid, start, end, days, reason, now),
            )
    finally:
        conn.close()
