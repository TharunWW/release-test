"""Business rules BR-1..BR-10."""
import re
from datetime import date, datetime, timedelta

from . import repository as repo

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class ServiceError(Exception):
    """Raised for rule violations; message is safe to show to staff."""


def membership_status(member, today=None):
    """BR-10: computed at read time. Returns INACTIVE, NO_PLAN, UPCOMING, ACTIVE or EXPIRED."""
    today = today or date.today()
    if member["status"] == "INACTIVE":
        return "INACTIVE"
    if not member.get("plan_id") or not member.get("plan_start_date"):
        return "NO_PLAN"
    start = date.fromisoformat(member["plan_start_date"])
    end = date.fromisoformat(member["plan_end_date"])
    if today < start:
        return "UPCOMING"
    if today > end:
        return "EXPIRED"
    return "ACTIVE"


def with_status(member, today=None):
    member = dict(member)
    member["membership_status"] = membership_status(member, today)
    return member


def register_member(conn, name, email, phone=None):
    name = (name or "").strip()
    email = (email or "").strip()
    phone = (phone or "").strip() or None
    if not name:
        raise ServiceError("Name is required.")
    if not EMAIL_RE.match(email):
        raise ServiceError("Please enter a valid email address.")
    if repo.find_member_by_email(conn, email):
        raise ServiceError("A member with this email already exists.")
    return repo.create_member(conn, name, email, phone)


def list_members(conn, search=None, today=None):
    return [with_status(m, today) for m in repo.list_members(conn, (search or "").strip() or None)]


def get_member(conn, member_id, today=None):
    member = repo.get_member(conn, member_id)
    if member is None:
        raise ServiceError("Member not found.")
    return with_status(member, today)


def set_member_active(conn, member_id, active):
    get_member(conn, member_id)
    repo.set_member_status(conn, member_id, "ACTIVE" if active else "INACTIVE")


def create_plan(conn, name, duration_days, price):
    name = (name or "").strip()
    if not name:
        raise ServiceError("Plan name is required.")
    try:
        duration = int(str(duration_days).strip())
    except (TypeError, ValueError):
        raise ServiceError("Duration must be a whole number of days.")
    if duration <= 0:
        raise ServiceError("Duration must be greater than zero.")
    try:
        amount = float(str(price).strip())
    except (TypeError, ValueError):
        raise ServiceError("Price must be a number.")
    if amount < 0:
        raise ServiceError("Price cannot be negative.")
    return repo.create_plan(conn, name, duration, amount)


def set_plan_active(conn, plan_id, active):
    if repo.get_plan(conn, plan_id) is None:
        raise ServiceError("Plan not found.")
    repo.set_plan_active(conn, plan_id, active)


def assign_plan(conn, member_id, plan_id, start_date=None):
    """BR-4, BR-5, BR-6."""
    get_member(conn, member_id)
    plan = repo.get_plan(conn, plan_id)
    if plan is None:
        raise ServiceError("Plan not found.")
    if not plan["is_active"]:
        raise ServiceError("This plan is deactivated and cannot be assigned.")
    if start_date:
        try:
            start = date.fromisoformat(str(start_date))
        except ValueError:
            raise ServiceError("Start date must be a valid date (YYYY-MM-DD).")
    else:
        start = date.today()
    end = start + timedelta(days=plan["duration_days"])
    repo.assign_plan(conn, member_id, plan["id"], start.isoformat(), end.isoformat())
    return start, end


def check_in(conn, member_id, now=None):
    """BR-7, BR-8."""
    now = now or datetime.now()
    member = get_member(conn, member_id, now.date())
    status = member["membership_status"]
    messages = {
        "INACTIVE": "Member is inactive and cannot check in.",
        "NO_PLAN": "Member has no membership plan.",
        "UPCOMING": "Member's plan has not started yet.",
        "EXPIRED": "Member's plan has expired.",
    }
    if status != "ACTIVE":
        raise ServiceError(messages[status])
    return repo.add_checkin(conn, member_id, now.isoformat(timespec="seconds"))


def list_checkins(conn, member_id=None, limit=100):
    return repo.list_checkins(conn, member_id, limit)
