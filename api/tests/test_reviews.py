from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from sqlalchemy.orm import Session

from app.admin_schemas import BookReviewWrite
from app.database import get_session
from app.main import app
from app.schemas import SyncSegment


def test_review_write_accepts_optional_affiliate_and_zero_duration() -> None:
    payload = BookReviewWrite(
        slug="dac-nhan-tam",
        book_title="Đắc Nhân Tâm",
        book_author="Dale Carnegie",
        review_title="Thử áp dụng Đắc Nhân Tâm ngoài đời thực",
        summary="Trải nghiệm thật khi thử các nguyên tắc giao tiếp.",
        who_is_it_for="Phù hợp với người muốn cải thiện cách lắng nghe.",
        duration_seconds=0,
        segments=[
            SyncSegment(
                id="p1",
                text="Đoạn mở đầu bài review.",
                startTime=0,
                endTime=0,
            )
        ],
    )
    assert payload.affiliate_url is None


def test_review_write_rejects_invalid_affiliate_scheme() -> None:
    with pytest.raises(ValidationError):
        BookReviewWrite(
            slug="dac-nhan-tam",
            book_title="Đắc Nhân Tâm",
            book_author="Dale Carnegie",
            review_title="Thử áp dụng Đắc Nhân Tâm ngoài đời thực",
            summary="Tóm tắt.",
            who_is_it_for="Người mới đi làm.",
            duration_seconds=0,
            segments=[
                SyncSegment(id="p1", text="Đoạn 1.", startTime=0, endTime=0)
            ],
            affiliate_url="javascript:alert(1)",
        )


def test_reviews_endpoint_rejects_invalid_page() -> None:
    def override_session() -> Iterator[Session]:
        with Session() as session:
            yield session

    app.dependency_overrides[get_session] = override_session
    try:
        response = TestClient(app).get("/v1/reviews?limit=101")
        assert response.status_code == 422
    finally:
        app.dependency_overrides.clear()
