from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.classification import StoryFormat, StoryOrigin
from app.database import get_session
from app.dependencies import Member
from app.schemas import (
    CatalogStory,
    ChapterContent,
    ChapterSummary,
    Mood,
    Page,
    StoryCounts,
)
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
    has_audio: bool | None = None,
    q: Annotated[str, Query(max_length=255)] = "",
) -> Page[CatalogStory]:
    rows = catalog.list_stories(
        session, limit + 1, offset, mood, genre_id, format, origin, q.strip(), has_audio
    )
    return Page(
        items=catalog.catalog_entries(session, rows[:limit]),
        limit=limit,
        offset=offset,
        has_more=len(rows) > limit,
    )


@router.get("/{slug}")
def story(slug: str, session: Database) -> CatalogStory:
    row = catalog.find_story(session, slug)
    if row is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    return catalog.catalog_entries(session, [row])[0]


class StoryViewWrite(BaseModel):
    visitor_id: UUID


@router.post("/{slug}/views")
def record_view(slug: str, payload: StoryViewWrite, session: Database) -> StoryCounts:
    counts = catalog.record_view(session, slug, payload.visitor_id)
    if counts is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    return counts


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
