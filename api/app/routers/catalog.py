from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.classification import StoryFormat, StoryOrigin
from app.database import get_session
from app.dependencies import Member
from app.schemas import ChapterContent, ChapterSummary, Mood, Page, StorySummary
from app.services import catalog

router = APIRouter(prefix="/v1/stories", tags=["stories"])
Database = Annotated[Session, Depends(get_session)]
Limit = Annotated[int, Query(ge=1, le=100)]
Offset = Annotated[int, Query(ge=0)]


@router.get("")
def stories(
    session: Database,
    limit: Limit = 20,
    offset: Offset = 0,
    mood: Mood | None = None,
    genre_id: Annotated[str | None, Query(max_length=60)] = None,
    format: StoryFormat | None = None,
    origin: StoryOrigin | None = None,
) -> Page[StorySummary]:
    rows = catalog.list_stories(
        session, limit + 1, offset, mood, genre_id, format, origin
    )
    return Page(
        items=[StorySummary.model_validate(row) for row in rows[:limit]],
        limit=limit,
        offset=offset,
        has_more=len(rows) > limit,
    )


@router.get("/{slug}")
def story(slug: str, session: Database) -> StorySummary:
    row = catalog.find_story(session, slug)
    if row is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    return StorySummary.model_validate(row)


@router.get("/{slug}/chapters")
def chapters(
    slug: str, session: Database, limit: Limit = 20, offset: Offset = 0
) -> Page[ChapterSummary]:
    row = catalog.find_story(session, slug)
    if row is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    rows = catalog.list_chapters(session, row.id, limit + 1, offset)
    return Page(
        items=[ChapterSummary.model_validate(chapter) for chapter in rows[:limit]],
        limit=limit,
        offset=offset,
        has_more=len(rows) > limit,
    )


@router.get("/{slug}/chapters/{chapter_slug}")
def chapter(
    slug: str, chapter_slug: str, _user: Member, session: Database
) -> ChapterContent:
    row = catalog.find_chapter(session, slug, chapter_slug)
    if row is None:
        raise HTTPException(404, "Không tìm thấy chương.")
    return ChapterContent.model_validate(row)
