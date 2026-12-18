from typing import Optional

from fastapi import Header, HTTPException

from app.db.database import get_conn


def get_current_user(authorization: Optional[str] = Header(default=None)) -> dict:
    """Resolve the bearer token to a user row. Login itself belongs to US-01."""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Authentication required")
    token = authorization[7:].strip()
    conn = get_conn()
    try:
        row = conn.execute(
            "SELECT u.id, u.name, u.email, u.role, u.annual_allowance "
            "FROM tokens t JOIN users u ON u.id = t.user_id WHERE t.token = ?",
            (token,),
        ).fetchone()
    finally:
        conn.close()
    if row is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    return dict(row)
