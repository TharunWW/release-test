"""SQLite access, schema creation and demo-user seeding."""
import os
import sqlite3
from datetime import datetime, timezone

DEFAULT_DB_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "leave.db")
DEFAULT_DB = os.path.abspath(DEFAULT_DB_PATH)

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('employee', 'manager')),
    manager_id INTEGER NULL REFERENCES users(id),
    annual_allowance INTEGER NOT NULL DEFAULT 20
);
CREATE TABLE IF NOT EXISTS tokens (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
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
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    decided_at TEXT NULL
);
"""

# (username, plain password, full name, role) - demo accounts only
DEMO_USERS = [
    ("employee", "employee123", "Eva Employee", "employee"),
    ("manager", "manager123", "Max Manager", "manager"),
]

DEMO_TOKEN = "demo-token"


def utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def get_db_path() -> str:
    return (
        os.environ.get("LEAVE_DB")
        or os.environ.get("LEAVE_DB_PATH")
        or os.path.abspath(DEFAULT_DB_PATH)
    )


db_path = get_db_path  # name used by the leave service


def get_connection(db_path: str | None = None) -> sqlite3.Connection:
    conn = sqlite3.connect(db_path or get_db_path())
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def get_conn() -> sqlite3.Connection:
    """Autocommit connection (statements apply immediately); path read at call time."""
    conn = sqlite3.connect(get_db_path(), isolation_level=None)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db(db_path: str | None = None, seed_demo: bool = True) -> None:
    """Create tables and seed demo users if they do not exist yet."""
    from app.auth.service import hash_password

    conn = get_connection(db_path)
    try:
        conn.executescript(SCHEMA)
        for username, password, full_name, role in DEMO_USERS:
            exists = conn.execute(
                "SELECT 1 FROM users WHERE username = ?", (username,)
            ).fetchone()
            if not exists:
                conn.execute(
                    "INSERT INTO users (username, password_hash, full_name, role) "
                    "VALUES (?, ?, ?, ?)",
                    (username, hash_password(password), full_name, role),
                )
        if seed_demo:
            employee = conn.execute(
                "SELECT id FROM users WHERE username = 'employee'"
            ).fetchone()
            conn.execute(
                "INSERT OR IGNORE INTO tokens (token, user_id) VALUES (?, ?)",
                (DEMO_TOKEN, employee["id"]),
            )
        conn.commit()
    finally:
        conn.close()


def seed_demo_data() -> None:
    """Idempotent team demo seed: a senior manager, two managers, three employees, pending requests."""
    from app.auth.service import hash_password

    conn = get_conn()
    try:
        if conn.execute("SELECT 1 FROM users WHERE username = 'senior'").fetchone():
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
