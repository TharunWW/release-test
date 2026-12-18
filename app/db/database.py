"""SQLite access, schema creation and demo-user seeding."""
import os
import sqlite3

DEFAULT_DB_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "leave.db")

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('employee', 'manager')),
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
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
"""

# (username, plain password, full name, role) - demo accounts only
DEMO_USERS = [
    ("employee", "employee123", "Eva Employee", "employee"),
    ("manager", "manager123", "Max Manager", "manager"),
]

DEMO_TOKEN = "demo-token"


def get_db_path() -> str:
    return (
        os.environ.get("LEAVE_DB_PATH")
        or os.environ.get("LEAVE_DB")
        or os.path.abspath(DEFAULT_DB_PATH)
    )


db_path = get_db_path  # name used by the leave service


def get_connection(db_path: str | None = None) -> sqlite3.Connection:
    conn = sqlite3.connect(db_path or get_db_path())
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


get_conn = get_connection  # name used by the leave service


def init_db(db_path: str | None = None, seed_demo: bool = True) -> None:
    """Create tables and seed demo users if they do not exist yet."""
    from app.auth.service import hash_password

    conn = get_connection(db_path)
    try:
        conn.executescript(SCHEMA)
        cols = [r["name"] for r in conn.execute("PRAGMA table_info(users)")]
        if "annual_allowance" not in cols:
            conn.execute(
                "ALTER TABLE users ADD COLUMN annual_allowance INTEGER NOT NULL DEFAULT 20"
            )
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
