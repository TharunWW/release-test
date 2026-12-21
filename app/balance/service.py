import sqlite3


def approved_days(conn: sqlite3.Connection, user_id: int) -> int:
    """Only approved leave deducts; pending, rejected and cancelled never do."""
    row = conn.execute(
        "SELECT COALESCE(SUM(days), 0) AS used FROM leave_requests "
        "WHERE user_id = ? AND status = 'approved'",
        (user_id,),
    ).fetchone()
    return int(row["used"])


def get_balance(conn: sqlite3.Connection, user: dict) -> dict:
    allowance = int(user["annual_allowance"])
    used = approved_days(conn, user["id"])
    return {"allowance": allowance, "used": used, "remaining": allowance - used}
