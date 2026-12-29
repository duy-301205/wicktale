from datetime import datetime
from typing import Annotated, Literal

from fastapi import APIRouter, HTTPException, Query, Response
from pydantic import BaseModel, ConfigDict, Field

from app.dependencies import Database, Member
from app.schemas import ChapterSummary, Page, StorySummary
from app.services import catalog, library

router = APIRouter(prefix="/v1/me", tags=["library"])
Status = Literal["saved", "reading", "completed"]


class ProgressUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    chapter_slug: str = Field(min_length=1, max_length=160)
    segment_id: str | None = Field(default=None, min_length=1, max_length=120)
    position_seconds: float = Field(ge=0, allow_inf_nan=False)
    completed: bool = False


class ReadingProgress(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    chapter_number: int
    segment_id: str | None
    position_seconds: float
    completed: bool
    updated_at: datetime


class LibraryItem(BaseModel):
    story: StorySummary
    saved: bool
    progress: ReadingProgress | None
    chapter: ChapterSummary | None


class BookmarkStatus(BaseModel):
    saved: bool


class LibraryPage(Page[LibraryItem]):
    counts: dict[str, int] | None = None


@router.get("/library")
def list_library(
    user: Member,
    session: Database,
    status: Status | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
    include_counts: bool = False,
) -> LibraryPage:
    rows = library.list_library(session, user.id, limit + 1, offset, status)
    return LibraryPage(
        items=[
            LibraryItem(
                story=StorySummary.model_validate(story),
                saved=saved,
                progress=ReadingProgress.model_validate(progress) if progress else None,
                chapter=ChapterSummary.model_validate(chapter) if chapter else None,
            )
            for story, progress, saved, chapter in rows[:limit]
        ],
        limit=limit,
        offset=offset,
        has_more=len(rows) > limit,
        counts=library.library_counts(session, user.id) if include_counts else None,
    )


@router.get("/progress/{slug}")
def get_progress(slug: str, user: Member, session: Database) -> ReadingProgress:
    story = catalog.find_story(session, slug)
    progress = library.get_progress(session, user.id, story.id) if story else None
    if progress is None:
        raise HTTPException(404, "Chưa có tiến độ đọc cho truyện này.")
    return ReadingProgress.model_validate(progress)


@router.put("/progress/{slug}")
def update_progress(
    slug: str, payload: ProgressUpdate, user: Member, session: Database
) -> ReadingProgress:
    chapter = catalog.find_chapter(session, slug, payload.chapter_slug)
    if chapter is None:
        raise HTTPException(404, "Không tìm thấy chương.")
    if payload.position_seconds > chapter.duration_seconds:
        raise HTTPException(422, "Vị trí nghe vượt quá thời lượng chương.")
    if payload.segment_id and not any(
        segment.get("id") == payload.segment_id for segment in chapter.segments
    ):
        raise HTTPException(422, "Không tìm thấy đoạn trong chương.")
    progress = library.save_progress(
        session,
        user.id,
        chapter,
        payload.segment_id,
        payload.position_seconds,
        payload.completed,
    )
    return ReadingProgress.model_validate(progress)


@router.get("/library/{slug}")
def bookmark_status(slug: str, user: Member, session: Database) -> BookmarkStatus:
    story = catalog.find_story(session, slug)
    if story is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    return BookmarkStatus(saved=library.is_saved(session, user.id, story.id))


@router.put("/library/{slug}", status_code=204)
def save_story(slug: str, user: Member, session: Database) -> Response:
    story = catalog.find_story(session, slug)
    if story is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    library.set_bookmark(session, user.id, story.id, saved=True)
    return Response(status_code=204)


@router.delete("/library/{slug}", status_code=204)
def unsave_story(slug: str, user: Member, session: Database) -> Response:
    story = catalog.find_story(session, slug)
    if story is not None:
        library.set_bookmark(session, user.id, story.id, saved=False)
    return Response(status_code=204)
