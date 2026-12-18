import os

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.db.database import init_db
from app.leave.router import router as leave_router


def create_app() -> FastAPI:
    init_db(seed_demo=os.environ.get("SEED_DEMO", "1") == "1")
    app = FastAPI(title="Leave Management")
    app.include_router(leave_router)
    static_dir = os.path.join(os.path.dirname(__file__), "static")
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")
    return app


app = create_app()
