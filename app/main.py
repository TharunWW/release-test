"""FastAPI application factory."""
import os

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.approvals.router import router as approvals_router
from app.auth.router import router as auth_router
from app.balance.router import router as balance_router
from app.db.database import init_db, seed_demo_data
from app.history.router import router as history_router
from app.leave.router import router as leave_router

STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")


def create_app() -> FastAPI:
    init_db(seed_demo=os.environ.get("SEED_DEMO", "1") == "1")
    seed_demo_data()
    app = FastAPI(title="Leave Management")

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    app.include_router(auth_router)
    app.include_router(approvals_router)
    app.include_router(leave_router)
    app.include_router(history_router)
    app.include_router(balance_router)

    if os.path.isdir(STATIC_DIR):
        app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
    return app


app = create_app()
