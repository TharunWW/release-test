"""JSON API (/api/...) and server-rendered HTML routes."""
from flask import (Blueprint, current_app, flash, jsonify, redirect,
                   render_template, request, url_for)

from .models import CATEGORIES, STATUSES, UNITS
from .service import FoodService, NotFound, ValidationError

bp = Blueprint("main", __name__)


def svc() -> FoodService:
    return FoodService(current_app.extensions["food_repo"])


# ---------------------------------------------------------------- JSON API
@bp.get("/api/items")
def api_list():
    a = request.args
    items = svc().list_items(a.get("q", ""), a.get("category", ""),
                             a.get("status", ""), a.get("sort", "expiry_date"),
                             a.get("order", "asc"))
    return jsonify([i.to_dict() for i in items])


@bp.post("/api/items")
def api_create():
    try:
        item = svc().create(request.get_json(silent=True) or {})
    except ValidationError as e:
        return jsonify({"errors": e.errors}), 400
    return jsonify(item.to_dict()), 201


@bp.get("/api/items/<int:item_id>")
def api_get(item_id):
    try:
        return jsonify(svc().get(item_id).to_dict())
    except NotFound:
        return jsonify({"error": "Item not found"}), 404


@bp.put("/api/items/<int:item_id>")
def api_update(item_id):
    try:
        item = svc().update(item_id, request.get_json(silent=True) or {})
    except ValidationError as e:
        return jsonify({"errors": e.errors}), 400
    except NotFound:
        return jsonify({"error": "Item not found"}), 404
    return jsonify(item.to_dict())


@bp.delete("/api/items/<int:item_id>")
def api_delete(item_id):
    try:
        svc().delete(item_id)
    except NotFound:
        return jsonify({"error": "Item not found"}), 404
    return "", 204


@bp.get("/api/summary")
def api_summary():
    return jsonify(svc().summary())


# ---------------------------------------------------------------- HTML UI
def _form_ctx(values, errors, title, action):
    return dict(values=values, errors=errors, title=title, action=action,
                units=UNITS, categories=CATEGORIES)


@bp.get("/")
def index():
    a = request.args
    filters = {"q": a.get("q", ""), "category": a.get("category", ""),
               "status": a.get("status", ""),
               "sort": a.get("sort", "expiry_date"), "order": a.get("order", "asc")}
    s = svc()
    return render_template("index.html", items=s.list_items(**filters),
                           summary=s.summary(), filters=filters,
                           categories=CATEGORIES, statuses=STATUSES)


@bp.route("/items/new", methods=["GET", "POST"])
def new_item():
    action = url_for("main.new_item")
    if request.method == "POST":
        try:
            svc().create(request.form)
            flash("Item added.", "success")
            return redirect(url_for("main.index"))
        except ValidationError as e:
            return render_template("form.html", **_form_ctx(
                request.form, e.errors, "Add item", action)), 400
    return render_template("form.html", **_form_ctx(
        {"unit": "pcs", "quantity": "1"}, {}, "Add item", action))


@bp.route("/items/<int:item_id>/edit", methods=["GET", "POST"])
def edit_item(item_id):
    s = svc()
    try:
        item = s.get(item_id)
    except NotFound:
        flash("Item not found.", "error")
        return redirect(url_for("main.index"))
    action = url_for("main.edit_item", item_id=item_id)
    if request.method == "POST":
        try:
            s.update(item_id, request.form)
            flash("Item updated.", "success")
            return redirect(url_for("main.index"))
        except ValidationError as e:
            return render_template("form.html", **_form_ctx(
                request.form, e.errors, "Edit item", action)), 400
        except NotFound:
            flash("Item not found.", "error")
            return redirect(url_for("main.index"))
    return render_template("form.html", **_form_ctx(
        item.to_dict(), {}, "Edit item", action))


@bp.post("/items/<int:item_id>/delete")
def delete_item(item_id):
    try:
        svc().delete(item_id)
        flash("Item deleted.", "success")
    except NotFound:
        flash("Item not found.", "error")
    return redirect(url_for("main.index"))
