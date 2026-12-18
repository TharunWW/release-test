from fastapi import HTTPException

from app.db.database import get_conn, utc_now

LEAVE_FIELDS = (
    "id, user_id, start_date, end_date, days, reason, status, manager_comment, created_at, decided_at"
)


def list_pending(manager_id: int) -> list[dict]:
    """Pending requests of the manager's direct reports, oldest first."""
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT r.id, r.user_id, r.start_date, r.end_date, r.days, r.reason, r.status,"
            " r.manager_comment, r.created_at, r.decided_at, u.full_name AS employee_name"
            " FROM leave_requests r JOIN users u ON u.id = r.user_id"
            " WHERE u.manager_id = ? AND r.status = 'pending'"
            " ORDER BY r.created_at ASC, r.id ASC",
            (manager_id,),
        ).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


def decide(manager_id: int, request_id: int, decision: str, comment: str | None) -> dict:
    """Approve or reject a pending request. Status, comment and decided_at change in one transaction."""
    comment = (comment or "").strip() or None
    conn = get_conn()
    try:
        conn.execute("BEGIN IMMEDIATE")
        try:
            row = conn.execute(
                "SELECT r.id, r.status, u.manager_id FROM leave_requests r"
                " JOIN users u ON u.id = r.user_id WHERE r.id = ?",
                (request_id,),
            ).fetchone()
            if row is None:
                raise HTTPException(status_code=404, detail="Leave request not found")
            if row["manager_id"] != manager_id:
                raise HTTPException(status_code=403, detail="This request is not from your team")
            if row["status"] != "pending":
                raise HTTPException(
                    status_code=400, detail=f"Only pending requests can be decided (this one is {row['status']})"
                )
            conn.execute(
                "UPDATE leave_requests SET status = ?, manager_comment = ?, decided_at = ? WHERE id = ?",
                (decision, comment, utc_now(), request_id),
            )
            conn.execute("COMMIT")
        except BaseException:
            conn.execute("ROLLBACK")
            raise
        updated = conn.execute(
            f"SELECT {LEAVE_FIELDS} FROM leave_requests WHERE id = ?", (request_id,)
        ).fetchone()
        return dict(updated)
    finally:
        conn.close()
