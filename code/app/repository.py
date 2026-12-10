"""SQLite persistence for food items (stdlib sqlite3)."""
import sqlite3
from datetime import datetime, timezone

from .models import FoodItem

SCHEMA = """
CREATE TABLE IF NOT EXISTS food_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    quantity REAL NOT NULL,
    unit TEXT NOT NULL,
    category TEXT NOT NULL,
    expiry_date TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
)
"""

_COLUMNS = "id, name, quantity, unit, category, expiry_date, notes, created_at"


class FoodRepository:
    def __init__(self, db_path: str):
        self.db_path = db_path
        self._shared = None
        if db_path == ":memory:":
            # An in-memory DB exists per connection, so keep one open.
            self._shared = self._open()
        self.init_db()

    def _open(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path, check_same_thread=False)
        conn.row_factory = sqlite3.Row
        return conn

    def _conn(self) -> sqlite3.Connection:
        return self._shared or self._open()

    def _run(self, sql: str, params: tuple = (), fetch: str | None = None):
        conn = self._conn()
        try:
            cur = conn.execute(sql, params)
            conn.commit()
            if fetch == "all":
                return cur.fetchall()
            if fetch == "one":
                return cur.fetchone()
            return cur
        finally:
            if conn is not self._shared and fetch is not None:
                conn.close()

    def init_db(self) -> None:
        conn = self._conn()
        conn.execute(SCHEMA)
        conn.commit()
        if conn is not self._shared:
            conn.close()

    @staticmethod
    def _to_item(row: sqlite3.Row) -> FoodItem:
        return FoodItem(**{k: row[k] for k in row.keys()})

    def add(self, item: FoodItem) -> FoodItem:
        created = datetime.now(timezone.utc).isoformat(timespec="seconds")
        conn = self._conn()
        try:
            cur = conn.execute(
                "INSERT INTO food_items (name, quantity, unit, category, "
                "expiry_date, notes, created_at) VALUES (?,?,?,?,?,?,?)",
                (item.name, item.quantity, item.unit, item.category,
                 item.expiry_date, item.notes, created))
            conn.commit()
            new_id = cur.lastrowid
        finally:
            if conn is not self._shared:
                conn.close()
        return self.get(new_id)

    def get(self, item_id: int) -> FoodItem | None:
        row = self._run(f"SELECT {_COLUMNS} FROM food_items WHERE id = ?",
                        (item_id,), fetch="one")
        return self._to_item(row) if row else None

    def list_all(self) -> list[FoodItem]:
        rows = self._run(f"SELECT {_COLUMNS} FROM food_items ORDER BY id",
                         fetch="all")
        return [self._to_item(r) for r in rows]

    def update(self, item: FoodItem) -> FoodItem | None:
        conn = self._conn()
        try:
            cur = conn.execute(
                "UPDATE food_items SET name=?, quantity=?, unit=?, category=?, "
                "expiry_date=?, notes=? WHERE id=?",
                (item.name, item.quantity, item.unit, item.category,
                 item.expiry_date, item.notes, item.id))
            conn.commit()
            changed = cur.rowcount
        finally:
            if conn is not self._shared:
                conn.close()
        return self.get(item.id) if changed else None

    def delete(self, item_id: int) -> bool:
        conn = self._conn()
        try:
            cur = conn.execute("DELETE FROM food_items WHERE id = ?", (item_id,))
            conn.commit()
            return cur.rowcount > 0
        finally:
            if conn is not self._shared:
                conn.close()
