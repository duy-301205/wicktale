from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy.orm import Session

from app.database import get_session
from app.schemas import BookReviewDetail, BookReviewSummary, ChapterMedia, Page
from app.services import reviews
from app.services.storage import StorageUnavailable, chapter_media

router = APIRouter(prefix="/v1/reviews", tags=["reviews"])
Database = Annotated[Session, Depends(get_session)]
Limit = Annotated[int, Query(ge=1, le=100)]
Offset = Annotated[int, Query(ge=0)]


@router.get("")
def list_reviews(
    session: Database,
    limit: Limit = 20,
    offset: Offset = 0,
    has_audio: bool | None = None,
    q: Annotated[str, Query(max_length=255)] = "",
) -> Page[BookReviewSummary]:
    rows = reviews.list_published_reviews(
        session, limit + 1, offset, q.strip(), has_audio
    )
    return Page(
        items=[BookReviewSummary.model_validate(item) for item in rows[:limit]],
        limit=limit,
        offset=offset,
        has_more=len(rows) > limit,
    )


@router.get("/{slug}")
def review_detail(slug: str, session: Database) -> BookReviewDetail:
    row = reviews.find_published_review(session, slug)
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài review.")
    return BookReviewDetail.model_validate(row)


@router.get("/{slug}/media")
def review_media(slug: str, response: Response, session: Database) -> ChapterMedia:
    row = reviews.find_published_review(session, slug)
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài review.")
    try:
        result = chapter_media(row.audio_key, row.sync_key)
    except StorageUnavailable as exc:
        raise HTTPException(503, "Kho âm thanh chưa sẵn sàng.") from exc
    response.headers["Cache-Control"] = "private, no-store"
    return result
