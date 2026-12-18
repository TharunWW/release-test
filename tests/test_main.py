"""US-1 Login: tests that load the real application factory in app/main.py."""
import os
import tempfile

os.environ.setdefault("LEAVE_DB_PATH", os.path.join(tempfile.mkdtemp(), "main-test.db"))

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app, create_app  # noqa: E402


def test_US1_AC1_full_app_login_and_me_work_end_to_end():
    client = TestClient(app)
    res = client.post(
        "/api/auth/login", json={"username": "employee", "password": "employee123"}
    )
    assert res.status_code == 200
    token = res.json()["token"]
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["role"] == "employee"


def test_US1_AC2_full_app_rejects_wrong_password():
    client = TestClient(app)
    res = client.post(
        "/api/auth/login", json={"username": "manager", "password": "nope"}
    )
    assert res.status_code == 401
    assert res.json()["detail"] == "Incorrect username or password"


def test_US1_AC4_full_app_me_requires_authentication():
    client = TestClient(app)
    assert client.get("/api/auth/me").status_code == 401


def test_US1_AC1_app_factory_serves_health_and_login_page():
    client = TestClient(create_app())
    assert client.get("/api/health").json() == {"status": "ok"}
    page = client.get("/")
    assert page.status_code == 200
    assert "app.js" in page.text
