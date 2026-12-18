"""FastAPI application factory."""
import os

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.auth.router import router as auth_router
from app.db.database import init_db

STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")


def create_app() -> FastAPI:
    init_db()
    app = FastAPI(title="Leave Management")

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    app.include_router(auth_router)

    if os.path.isdir(STATIC_DIR):
        app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
    return app


app = create_app()
