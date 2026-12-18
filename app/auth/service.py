"""Password hashing, bearer tokens and role-based access helpers."""
import hashlib
import hmac
import secrets
import sqlite3

from fastapi import Depends, Header, HTTPException

from app.db.database import get_connection

PBKDF2_ITERATIONS = 200_000


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, PBKDF2_ITERATIONS
    )
    return f"pbkdf2_sha256${PBKDF2_ITERATIONS}${salt.hex()}${digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        _, iterations, salt_hex, digest_hex = stored.split("$")
        digest = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            bytes.fromhex(salt_hex),
            int(iterations),
        )
    except (ValueError, TypeError):
        return False
    return hmac.compare_digest(digest.hex(), digest_hex)


def authenticate(username: str, password: str) -> sqlite3.Row | None:
    """Return the user row when credentials are valid, otherwise None."""
    conn = get_connection()
    try:
        user = conn.execute(
            "SELECT * FROM users WHERE username = ?", (username,)
        ).fetchone()
    finally:
        conn.close()
    if user is None:
        # Spend comparable time so unknown users are not distinguishable.
        verify_password(password, hash_password("dummy"))
        return None
    return user if verify_password(password, user["password_hash"]) else None


def create_token(user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    conn = get_connection()
    try:
        conn.execute(
            "INSERT INTO tokens (token, user_id) VALUES (?, ?)", (token, user_id)
        )
        conn.commit()
    finally:
        conn.close()
    return token


def get_user_by_token(token: str) -> sqlite3.Row | None:
    conn = get_connection()
    try:
        return conn.execute(
            "SELECT u.id, u.username, u.full_name, u.full_name AS name, u.role, "
            "u.manager_id, u.annual_allowance FROM tokens t "
            "JOIN users u ON u.id = t.user_id WHERE t.token = ?",
            (token,),
        ).fetchone()
    finally:
        conn.close()


def get_current_user(authorization: str | None = Header(default=None)) -> dict:
    """401 when the bearer token is missing or invalid."""
    scheme, _, token = (authorization or "").partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    user = get_user_by_token(token.strip())
    if user is None:
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    return dict(user)


def require_role(*roles: str):
    """Dependency factory: 403 when the signed-in user's role is not allowed."""

    def checker(user: dict = Depends(get_current_user)) -> dict:
        if user["role"] not in roles:
            raise HTTPException(status_code=403, detail="Not permitted for your role")
        return user

    return checker
