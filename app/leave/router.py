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
        detail = exc.args[0]
        code = 409 if isinstance(detail, dict) and "overlap" in detail else 422
        raise HTTPException(status_code=code, detail=detail)
    finally:
        conn.close()


@router.post("/{request_id}/cancel")
def cancel_leave_request(request_id: int, user: dict = Depends(get_current_user)):
    conn = get_conn()
    try:
        return service.cancel_request(conn, user, request_id)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc.args[0]))
    except PermissionError as exc:
        raise HTTPException(status_code=403, detail=str(exc.args[0]))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc.args[0]))
    finally:
        conn.close()
