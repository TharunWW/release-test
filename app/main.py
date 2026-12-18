"""FastAPI application factory."""
import os

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.approvals.router import router as approvals_router
from app.auth.router import router as auth_router
from app.db.database import init_db, seed_demo_data

STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")


def create_app() -> FastAPI:
    init_db()
    seed_demo_data()
    app = FastAPI(title="Leave Management")

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    app.include_router(auth_router)
    app.include_router(approvals_router)

    if os.path.isdir(STATIC_DIR):
        app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
    return app


app = create_app()
