import os

from flask import Flask


def create_app(db_path=None):
    app = Flask(__name__)
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-only-change-me")
    app.config["DB_PATH"] = db_path or os.environ.get("GYM_DB_PATH", "gym.db")

    from . import db, web

    db.init_db_path(app.config["DB_PATH"])
    app.teardown_appcontext(db.close_db)
    app.register_blueprint(web.bp)
    return app
