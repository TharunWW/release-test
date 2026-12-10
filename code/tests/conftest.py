import pytest

from src import create_app
from src import db as dbmod


@pytest.fixture
def app(tmp_path):
    return create_app(str(tmp_path / "test.db"))


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def conn(tmp_path):
    c = dbmod.connect(str(tmp_path / "repo.db"))
    dbmod.init_db(c)
    yield c
    c.close()
