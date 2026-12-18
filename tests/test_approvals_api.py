import os
import sqlite3

import pytest
from fastapi.testclient import TestClient


@pytest.fixture()
def env(tmp_path, monkeypatch):
    monkeypatch.setenv("LEAVE_DB", str(tmp_path / "test.db"))
    from app.main import create_app
    from app.auth.service import create_token

    client = TestClient(create_app())
    conn = sqlite3.connect(os.environ["LEAVE_DB"])
    conn.row_factory = sqlite3.Row
    ids = {r["username"]: r["id"] for r in conn.execute("SELECT id, username FROM users")}
    req = {r["user_id"]: r["id"] for r in conn.execute("SELECT id, user_id FROM leave_requests")}
    conn.close()
    headers = {n: {"Authorization": "Bearer " + create_token(ids[n])} for n in ids}
    return {"client": client, "h": headers, "ids": ids, "req": req}


def _row(request_id):
    conn = sqlite3.connect(os.environ["LEAVE_DB"])
    conn.row_factory = sqlite3.Row
    r = conn.execute("SELECT * FROM leave_requests WHERE id = ?", (request_id,)).fetchone()
    conn.close()
    return dict(r)


def test_US3_AC1_manager_sees_only_direct_reports_pending(env):
    res = env["client"].get("/api/approvals/pending", headers=env["h"]["maya"])
    assert res.status_code == 200
    names = sorted(i["employee_name"] for i in res.json())
    assert names == ["Alice Employee", "Bob Employee"]
    assert all(i["status"] == "pending" for i in res.json())


def test_US3_AC2_approve_sets_status_comment_and_decided_at(env):
    rid = env["req"][env["ids"]["alice"]]
    res = env["client"].post(f"/api/approvals/{rid}/decision", json={"decision": "approved", "comment": "Enjoy!"},
                             headers=env["h"]["maya"])
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "approved" and body["manager_comment"] == "Enjoy!" and body["decided_at"]
    row = _row(rid)
    assert row["status"] == "approved" and row["decided_at"]
    pending = env["client"].get("/api/approvals/pending", headers=env["h"]["maya"]).json()
    assert rid not in [i["id"] for i in pending]


def test_US3_AC3_reject_with_optional_comment(env):
    rid = env["req"][env["ids"]["bob"]]
    res = env["client"].post(f"/api/approvals/{rid}/decision", json={"decision": "rejected"},
                             headers=env["h"]["maya"])
    assert res.status_code == 200
    assert res.json()["status"] == "rejected" and res.json()["manager_comment"] is None


def test_US3_AC4_only_pending_can_be_decided(env):
    rid = env["req"][env["ids"]["alice"]]
    ok = env["client"].post(f"/api/approvals/{rid}/decision", json={"decision": "approved"}, headers=env["h"]["maya"])
    assert ok.status_code == 200
    again = env["client"].post(f"/api/approvals/{rid}/decision", json={"decision": "rejected"}, headers=env["h"]["maya"])
    assert again.status_code == 400
    assert _row(rid)["status"] == "approved"


def test_US3_AC5_outside_team_forbidden_and_unknown_not_found(env):
    carol_req = env["req"][env["ids"]["carol"]]
    res = env["client"].post(f"/api/approvals/{carol_req}/decision", json={"decision": "approved"},
                             headers=env["h"]["maya"])
    assert res.status_code == 403
    assert _row(carol_req)["status"] == "pending"
    missing = env["client"].post("/api/approvals/9999/decision", json={"decision": "approved"}, headers=env["h"]["maya"])
    assert missing.status_code == 404
    emp = env["client"].get("/api/approvals/pending", headers=env["h"]["alice"])
    assert emp.status_code == 403
    assert env["client"].get("/api/approvals/pending").status_code == 401


def test_US3_AC5_invalid_decision_rejected(env):
    rid = env["req"][env["ids"]["alice"]]
    res = env["client"].post(f"/api/approvals/{rid}/decision", json={"decision": "maybe"}, headers=env["h"]["maya"])
    assert res.status_code == 422
