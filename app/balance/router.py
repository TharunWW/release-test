from fastapi import APIRouter, Depends

from app.auth.service import get_current_user
from app.balance import service
from app.db.database import get_conn

router = APIRouter(prefix="/api/balance", tags=["balance"])


@router.get("")
def read_balance(user: dict = Depends(get_current_user)):
    conn = get_conn()
    try:
        return service.get_balance(conn, user)
    finally:
        conn.close()
