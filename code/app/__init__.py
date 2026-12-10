"""Application factory for the Food Management app."""
import os

from flask import Flask

from .repository import FoodRepository


def create_app(test_config: dict | None = None) -> Flask:
    app = Flask(__name__)
    app.config.update(
        SECRET_KEY=os.environ.get("SECRET_KEY", "dev-only-change-me"),
        DATABASE=os.environ.get(
            "FOOD_DB", os.path.join(os.path.dirname(os.path.dirname(__file__)), "food.db")),
    )
    if test_config:
        app.config.update(test_config)

    app.extensions["food_repo"] = FoodRepository(app.config["DATABASE"])

    from .routes import bp  # defined in Step 2
    app.register_blueprint(bp)
    return app
