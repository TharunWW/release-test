from flask import Blueprint, flash, redirect, render_template, request, url_for

from . import repository as repo
from . import services
from .db import get_db
from .services import ServiceError

bp = Blueprint("web", __name__)


@bp.route("/")
def index():
    return redirect(url_for("web.members"))


# ---- members ----
@bp.route("/members")
def members():
    search = request.args.get("q", "")
    items = services.list_members(get_db(), search)
    return render_template("members.html", members=items, search=search)


@bp.route("/members/new", methods=["GET", "POST"])
def member_new():
    form = request.form if request.method == "POST" else {}
    if request.method == "POST":
        try:
            member_id = services.register_member(
                get_db(), form.get("name"), form.get("email"), form.get("phone")
            )
            flash("Member registered.", "success")
            return redirect(url_for("web.member_detail", member_id=member_id))
        except ServiceError as e:
            flash(str(e), "danger")
    return render_template("member_form.html", form=form)


@bp.route("/members/<int:member_id>")
def member_detail(member_id):
    db = get_db()
    try:
        member = services.get_member(db, member_id)
    except ServiceError as e:
        flash(str(e), "danger")
        return redirect(url_for("web.members"))
    return render_template(
        "member_detail.html",
        member=member,
        plans=repo.list_plans(db, active_only=True),
        checkins=services.list_checkins(db, member_id, 20),
    )


@bp.route("/members/<int:member_id>/assign", methods=["POST"])
def member_assign(member_id):
    try:
        plan_id = int(request.form.get("plan_id", ""))
        start, end = services.assign_plan(
            get_db(), member_id, plan_id, request.form.get("start_date") or None
        )
        flash(f"Plan assigned: {start} to {end}.", "success")
    except ValueError:
        flash("Please choose a plan.", "danger")
    except ServiceError as e:
        flash(str(e), "danger")
    return redirect(url_for("web.member_detail", member_id=member_id))


@bp.route("/members/<int:member_id>/status", methods=["POST"])
def member_status(member_id):
    active = request.form.get("active") == "1"
    try:
        services.set_member_active(get_db(), member_id, active)
        flash("Member activated." if active else "Member deactivated.", "success")
    except ServiceError as e:
        flash(str(e), "danger")
    return redirect(url_for("web.member_detail", member_id=member_id))


@bp.route("/members/<int:member_id>/checkin", methods=["POST"])
def member_checkin(member_id):
    try:
        services.check_in(get_db(), member_id)
        flash("Check-in recorded.", "success")
    except ServiceError as e:
        flash(str(e), "danger")
    return redirect(url_for("web.member_detail", member_id=member_id))


# ---- plans ----
@bp.route("/plans")
def plans():
    return render_template("plans.html", plans=repo.list_plans(get_db()))


@bp.route("/plans/new", methods=["GET", "POST"])
def plan_new():
    form = request.form if request.method == "POST" else {}
    if request.method == "POST":
        try:
            services.create_plan(
                get_db(), form.get("name"), form.get("duration_days"), form.get("price")
            )
            flash("Plan created.", "success")
            return redirect(url_for("web.plans"))
        except ServiceError as e:
            flash(str(e), "danger")
    return render_template("plan_form.html", form=form)


@bp.route("/plans/<int:plan_id>/toggle", methods=["POST"])
def plan_toggle(plan_id):
    active = request.form.get("active") == "1"
    try:
        services.set_plan_active(get_db(), plan_id, active)
        flash("Plan activated." if active else "Plan deactivated.", "success")
    except ServiceError as e:
        flash(str(e), "danger")
    return redirect(url_for("web.plans"))


# ---- check-ins ----
@bp.route("/checkins", methods=["GET", "POST"])
def checkins():
    db = get_db()
    if request.method == "POST":
        try:
            services.check_in(db, int(request.form.get("member_id", "")))
            flash("Check-in recorded.", "success")
        except ValueError:
            flash("Please choose a member.", "danger")
        except ServiceError as e:
            flash(str(e), "danger")
        return redirect(url_for("web.checkins"))
    return render_template(
        "checkins.html",
        checkins=services.list_checkins(db),
        members=services.list_members(db),
    )
