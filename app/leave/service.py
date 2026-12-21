import sqlite3
from datetime import date, timedelta
from typing import Dict, Optional


def parse_date(value: Optional[str]) -> Optional[date]:
    if not value:
        return None
    try:
        return date.fromisoformat(value)
    except ValueError:
        return None


def working_days(start: date, end: date) -> int:
    """Count Monday-Friday days between start and end, inclusive."""
    count = 0
    current = start
    while current <= end:
        if current.weekday() < 5:
            count += 1
        current += timedelta(days=1)
    return count


def used_days(conn: sqlite3.Connection, user_id: int) -> int:
    row = conn.execute(
        "SELECT COALESCE(SUM(days), 0) AS used FROM leave_requests "
        "WHERE user_id = ? AND status IN ('pending', 'approved')",
        (user_id,),
    ).fetchone()
    return int(row["used"])


def remaining_balance(conn: sqlite3.Connection, user: dict) -> int:
    return int(user["annual_allowance"]) - used_days(conn, user["id"])


def find_overlap(conn: sqlite3.Connection, user_id: int, start: date, end: date):
    """First own pending/approved request overlapping [start, end] (inclusive), or None."""
    return conn.execute(
        "SELECT start_date, end_date, status FROM leave_requests "
        "WHERE user_id = ? AND status IN ('pending', 'approved') "
        "AND start_date <= ? AND end_date >= ? ORDER BY start_date LIMIT 1",
        (user_id, end.isoformat(), start.isoformat()),
    ).fetchone()


def validate(payload: dict) -> Dict[str, str]:
    errors: Dict[str, str] = {}
    start = parse_date(payload.get("start_date"))
    end = parse_date(payload.get("end_date"))
    if not payload.get("start_date"):
        errors["start_date"] = "Start date is required"
    elif start is None:
        errors["start_date"] = "Start date must be a valid date"
    if not payload.get("end_date"):
        errors["end_date"] = "End date is required"
    elif end is None:
        errors["end_date"] = "End date must be a valid date"
    if not (payload.get("reason") or "").strip():
        errors["reason"] = "Reason is required"
    if start and end and end < start:
        errors["end_date"] = "End date must be on or after the start date"
    return errors


def create_leave_request(conn: sqlite3.Connection, user: dict, payload: dict) -> dict:
    """Returns the created request. Raises ValueError(errors dict) on failure."""
    errors = validate(payload)
    if errors:
        raise ValueError(errors)
    start = parse_date(payload["start_date"])
    end = parse_date(payload["end_date"])
    clash = find_overlap(conn, user["id"], start, end)
    if clash:
        raise ValueError(
            {
                "overlap": f"Overlaps your {clash['status']} request "
                f"from {clash['start_date']} to {clash['end_date']}"
            }
        )
    days = working_days(start, end)
    remaining = remaining_balance(conn, user)
    if days > remaining:
        raise ValueError(
            {"balance": f"Insufficient leave balance: {days} working days requested, {remaining} remaining"}
        )
    cur = conn.execute(
        "INSERT INTO leave_requests (user_id, start_date, end_date, days, reason, status) "
        "VALUES (?, ?, ?, ?, ?, 'pending')",
        (user["id"], start.isoformat(), end.isoformat(), days, payload["reason"].strip()),
    )
    conn.commit()
    return {
        "id": cur.lastrowid,
        "start_date": start.isoformat(),
        "end_date": end.isoformat(),
        "days": days,
        "reason": payload["reason"].strip(),
        "status": "pending",
    }


# ---------- US-06: cancel a pending request ----------


def cancel_request(conn: sqlite3.Connection, user: dict, request_id: int) -> dict:
    """Withdraw the user's own pending request.

    Raises LookupError (unknown id), PermissionError (not the owner) or
    ValueError (not pending). Balance needs no adjustment: used_days only
    counts pending/approved requests, so cancelled days are freed automatically.
    """
    row = conn.execute(
        "SELECT id, user_id, start_date, end_date, days, reason, status "
        "FROM leave_requests WHERE id = ?",
        (request_id,),
    ).fetchone()
    if row is None:
        raise LookupError("Leave request not found")
    if row["user_id"] != user["id"]:
        raise PermissionError("You can only cancel your own requests")
    if row["status"] != "pending":
        raise ValueError("Only pending requests can be cancelled")
    conn.execute("UPDATE leave_requests SET status = 'cancelled' WHERE id = ?", (request_id,))
    conn.commit()
    return {
        "id": row["id"],
        "start_date": row["start_date"],
        "end_date": row["end_date"],
        "days": row["days"],
        "reason": row["reason"],
        "status": "cancelled",
    }
