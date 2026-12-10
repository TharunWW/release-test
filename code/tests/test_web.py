def test_index_redirects(client):
    assert client.get("/").status_code == 302


def test_empty_states(client):
    assert b"No members yet" in client.get("/members").data
    assert b"No plans yet" in client.get("/plans").data
    assert b"No check-ins yet" in client.get("/checkins").data


def test_full_flow(client):
    r = client.post("/plans/new", data={"name": "Monthly", "duration_days": "30", "price": "40"}, follow_redirects=True)
    assert b"Plan created" in r.data
    r = client.post("/members/new", data={"name": "Ann", "email": "ann@x.com"}, follow_redirects=True)
    assert b"Member registered" in r.data
    r = client.post("/members/1/checkin", follow_redirects=True)
    assert b"no membership plan" in r.data
    r = client.post("/members/1/assign", data={"plan_id": "1"}, follow_redirects=True)
    assert b"Plan assigned" in r.data
    r = client.post("/members/1/checkin", follow_redirects=True)
    assert b"Check-in recorded" in r.data
    assert b"Ann" in client.get("/checkins").data


def test_duplicate_email_shows_error(client):
    data = {"name": "Ann", "email": "ann@x.com"}
    client.post("/members/new", data=data)
    r = client.post("/members/new", data=data)
    assert b"already exists" in r.data


def test_invalid_plan_shows_error(client):
    r = client.post("/plans/new", data={"name": "X", "duration_days": "0", "price": "1"})
    assert b"greater than zero" in r.data


def test_unknown_member_redirects(client):
    assert client.get("/members/999").status_code == 302


def test_deactivated_plan_not_offered(client):
    client.post("/plans/new", data={"name": "Old", "duration_days": "30", "price": "1"})
    client.post("/members/new", data={"name": "Ann", "email": "ann@x.com"})
    client.post("/plans/1/toggle", data={"active": "0"})
    assert b"No active plans available" in client.get("/members/1").data
