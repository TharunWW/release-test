"""US-5: the signed-in user's own leave request history."""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException

from app.auth.service import get_current_user
from app.db.database import get_conn

router = APIRouter(prefix="/api/leave", tags=["history"])

STATUSES = ("pending", "approved", "rejected", "cancelled")


@router.get("")
def list_my_requests(status: Optional[str] = None, user: dict = Depends(get_current_user)):
    if status is not None and status not in STATUSES:
        raise HTTPException(status_code=422, detail="status must be one of: " + ", ".join(STATUSES))
    sql = (
        "SELECT id, start_date, end_date, days, reason, status, manager_comment, created_at "
        "FROM leave_requests WHERE user_id = ?"
    )
    params = [user["id"]]
    if status:
        sql += " AND status = ?"
        params.append(status)
    sql += " ORDER BY created_at DESC, id DESC"
    conn = get_conn()
    try:
        return [dict(r) for r in conn.execute(sql, params).fetchall()]
    finally:
        conn.close()
