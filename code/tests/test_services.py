from datetime import date, datetime

import pytest

from src import services
from src.services import ServiceError


def _member(conn, email="a@x.com"):
    return services.register_member(conn, "Ann", email)


def _plan(conn, days=30):
    return services.create_plan(conn, "Monthly", days, 40)


def test_register_validation(conn):
    with pytest.raises(ServiceError):
        services.register_member(conn, "", "a@x.com")
    with pytest.raises(ServiceError):
        services.register_member(conn, "Ann", "not-an-email")


def test_duplicate_email(conn):
    _member(conn)
    with pytest.raises(ServiceError, match="already exists"):
        _member(conn, "A@X.com")


def test_plan_validation(conn):
    with pytest.raises(ServiceError):
        services.create_plan(conn, "P", 0, 10)
    with pytest.raises(ServiceError):
        services.create_plan(conn, "P", 30, -1)
    with pytest.raises(ServiceError):
        services.create_plan(conn, "P", "abc", 1)


def test_assign_computes_end_date(conn):
    m, p = _member(conn), _plan(conn, 30)
    start, end = services.assign_plan(conn, m, p, "2025-01-01")
    assert end == date(2025, 1, 31)


def test_assign_replaces_plan(conn):
    m, p = _member(conn), _plan(conn, 30)
    p2 = services.create_plan(conn, "Weekly", 7, 10)
    services.assign_plan(conn, m, p, "2025-01-01")
    services.assign_plan(conn, m, p2, "2025-02-01")
    got = services.get_member(conn, m)
    assert got["plan_id"] == p2 and got["plan_end_date"] == "2025-02-08"


def test_cannot_assign_deactivated_plan(conn):
    m, p = _member(conn), _plan(conn)
    services.set_plan_active(conn, p, False)
    with pytest.raises(ServiceError, match="deactivated"):
        services.assign_plan(conn, m, p)


def test_deactivated_plan_stays_valid_for_existing(conn):
    m, p = _member(conn), _plan(conn)
    services.assign_plan(conn, m, p, date.today().isoformat())
    services.set_plan_active(conn, p, False)
    assert services.check_in(conn, m)


def test_checkin_rules(conn):
    m = _member(conn)
    with pytest.raises(ServiceError, match="no membership plan"):
        services.check_in(conn, m)
    p = _plan(conn, 10)
    services.assign_plan(conn, m, p, "2025-01-01")
    with pytest.raises(ServiceError, match="expired"):
        services.check_in(conn, m, datetime(2025, 3, 1, 9, 0))
    assert services.check_in(conn, m, datetime(2025, 1, 11, 9, 0))  # inclusive end date
    assert services.check_in(conn, m, datetime(2025, 1, 11, 18, 0))  # multiple per day


def test_checkin_upcoming_and_inactive(conn):
    m, p = _member(conn), _plan(conn)
    services.assign_plan(conn, m, p, "2030-01-01")
    with pytest.raises(ServiceError, match="not started"):
        services.check_in(conn, m)
    services.assign_plan(conn, m, p, date.today().isoformat())
    services.set_member_active(conn, m, False)
    with pytest.raises(ServiceError, match="inactive"):
        services.check_in(conn, m)


def test_history_retained_on_deactivate(conn):
    m, p = _member(conn), _plan(conn)
    services.assign_plan(conn, m, p, date.today().isoformat())
    services.check_in(conn, m)
    services.set_member_active(conn, m, False)
    assert len(services.list_checkins(conn, m)) == 1
