import os
import sqlite3

DEFAULT_DB = os.path.join(os.path.dirname(__file__), "..", "..", "leave.db")

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL DEFAULT 'employee',
    annual_allowance INTEGER NOT NULL DEFAULT 20
);
CREATE TABLE IF NOT EXISTS tokens (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id)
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


def db_path() -> str:
    return os.environ.get("LEAVE_DB", DEFAULT_DB)


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(db_path())
    conn.row_factory = sqlite3.Row
    return conn


def init_db(seed_demo: bool = False) -> None:
    conn = get_conn()
    try:
        conn.executescript(SCHEMA)
        if seed_demo:
            conn.execute(
                "INSERT OR IGNORE INTO users (id, name, email, annual_allowance) "
                "VALUES (1, 'Demo Employee', 'demo@example.com', 20)"
            )
            conn.execute("INSERT OR IGNORE INTO tokens (token, user_id) VALUES ('demo-token', 1)")
        conn.commit()
    finally:
        conn.close()
