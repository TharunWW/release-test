import os

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.approvals.router import router as approvals_router
from app.db.database import init_db, seed_demo_data

STATIC_DIR = os.path.join(os.path.dirname(__file__), "static")


def create_app() -> FastAPI:
    init_db()
    seed_demo_data()
    app = FastAPI(title="Leave Management")
    app.include_router(approvals_router)
    app.mount("/", StaticFiles(directory=STATIC_DIR, html=True), name="static")
    return app


app = create_app()
