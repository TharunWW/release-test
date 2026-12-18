from fastapi import APIRouter, Depends, HTTPException

from app.auth.service import get_current_user
from app.db.database import get_conn
from app.leave import service

router = APIRouter(prefix="/api/leave", tags=["leave"])


@router.post("", status_code=201)
def apply_for_leave(payload: dict, user: dict = Depends(get_current_user)):
    conn = get_conn()
    try:
        return service.create_leave_request(conn, user, payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=exc.args[0])
    finally:
        conn.close()
