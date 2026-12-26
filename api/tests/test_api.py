from collections.abc import Iterator

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.database import get_session
from app.main import app


def test_health_includes_request_id() -> None:
    response = TestClient(app).get("/health")
    assert response.json() == {"status": "ok"}
    assert len(response.headers["X-Request-ID"]) == 32


def test_catalog_rejects_invalid_page() -> None:
    def override_session() -> Iterator[Session]:
        with Session() as session:
            yield session

    app.dependency_overrides[get_session] = override_session
    try:
        response = TestClient(app).get("/v1/stories?limit=101")
        assert response.status_code == 422
    finally:
        app.dependency_overrides.clear()
