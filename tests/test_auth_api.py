"""US-1 Login: API tests. Each test name carries its acceptance-criteria tag."""
import os
import tempfile

_DB_DIR = tempfile.mkdtemp()
os.environ["LEAVE_DB_PATH"] = os.path.join(_DB_DIR, "test.db")

import pytest  # noqa: E402
from fastapi import Depends, FastAPI  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.auth.router import router as auth_router  # noqa: E402
from app.auth.service import require_role  # noqa: E402
from app.db.database import init_db  # noqa: E402


@pytest.fixture()
def client():
    init_db()
    app = FastAPI()
    app.include_router(auth_router)

    # Test-only routes standing in for the manager endpoints built in US-3.
    @app.get("/test/manager-only")
    def manager_only(user: dict = Depends(require_role("manager"))):
        return {"ok": True}

    @app.get("/test/employee-only")
    def employee_only(user: dict = Depends(require_role("employee"))):
        return {"ok": True}

    return TestClient(app)


def _login(client, username, password):
    return client.post("/api/auth/login", json={"username": username, "password": password})


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


def test_US1_AC1_valid_login_returns_token_and_role(client):
    res = _login(client, "employee", "employee123")
    assert res.status_code == 200
    body = res.json()
    assert body["token"]
    assert body["user"]["role"] == "employee"
    assert "password_hash" not in body["user"]
    res = _login(client, "manager", "manager123")
    assert res.json()["user"]["role"] == "manager"


def test_US1_AC1_me_returns_signed_in_user(client):
    token = _login(client, "manager", "manager123").json()["token"]
    res = client.get("/api/auth/me", headers=_auth(token))
    assert res.status_code == 200
    assert res.json()["username"] == "manager"


def test_US1_AC2_wrong_password_rejected_with_generic_message(client):
    res = _login(client, "employee", "wrong")
    assert res.status_code == 401
    assert res.json()["detail"] == "Incorrect username or password"


def test_US1_AC2_unknown_user_gets_same_message(client):
    res = _login(client, "nobody", "whatever")
    assert res.status_code == 401
    assert res.json()["detail"] == "Incorrect username or password"


def test_US1_AC3_employee_forbidden_on_manager_route(client):
    token = _login(client, "employee", "employee123").json()["token"]
    assert client.get("/test/manager-only", headers=_auth(token)).status_code == 403


def test_US1_AC3_manager_allowed_on_manager_route(client):
    token = _login(client, "manager", "manager123").json()["token"]
    assert client.get("/test/manager-only", headers=_auth(token)).status_code == 200
    assert client.get("/test/employee-only", headers=_auth(token)).status_code == 403


def test_US1_AC4_missing_token_is_401(client):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/test/manager-only").status_code == 401


def test_US1_AC4_invalid_token_is_401(client):
    res = client.get("/api/auth/me", headers=_auth("not-a-real-token"))
    assert res.status_code == 401


def test_US1_AC5_passwords_are_stored_hashed(client):
    from app.db.database import get_connection

    conn = get_connection()
    try:
        rows = conn.execute("SELECT password_hash FROM users").fetchall()
    finally:
        conn.close()
    assert rows
    for row in rows:
        assert row["password_hash"].startswith("pbkdf2_sha256$")
        assert "employee123" not in row["password_hash"]
        assert "manager123" not in row["password_hash"]
