import logging
from datetime import datetime
from typing import Annotated, Literal

from fastapi import APIRouter, HTTPException, Path, Query, Response
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError

from app.admin_schemas import (
    ChapterWrite,
    CoverUploadRequest,
    MediaUpload,
    MediaUploadRequest,
    StoryWrite,
)
from app.dependencies import Admin, Database
from app.schemas import ChapterContent, ChapterMedia, Page, StorySummary
from app.services import catalog, editorial, storage

router = APIRouter(prefix="/v1/admin/stories", tags=["admin"])
logger = logging.getLogger("uvicorn.error")


class StoryRecord(StorySummary):
    published_at: datetime | None
    hidden_at: datetime | None
    updated_at: datetime | None
    updated_by: str | None
    has_audio: bool | None = None


class ChapterRecord(ChapterContent):
    audio_key: str | None
    sync_key: str | None


class StoryPage(Page[StoryRecord]):
    counts: dict[str, int]


class Publication(BaseModel):
    published: bool


class StoryEdition(BaseModel):
    story: StoryWrite
    chapter: ChapterWrite


@router.get("")
def stories(
    _admin: Admin,
    session: Database,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
    status: Literal["published", "draft", "hidden"] | None = None,
    q: Annotated[str, Query(max_length=255)] = "",
) -> StoryPage:
    rows = editorial.list_stories(session, limit + 1, offset, status, q.strip())
    media_stories = editorial.stories_with_audio(
        session, [story.id for story in rows[:limit]]
    )
    return StoryPage(
        items=[
            StoryRecord.model_validate(story).model_copy(
                update={"has_audio": story.id in media_stories}
            )
            for story in rows[:limit]
        ],
        limit=limit,
        offset=offset,
        has_more=len(rows) > limit,
        counts=editorial.story_status_counts(session),
    )


@router.post("", status_code=201)
def create_story(payload: StoryWrite, admin: Admin, session: Database) -> StoryRecord:
    try:
        story = editorial.save_story(session, payload, admin.name)
    except IntegrityError as exc:
        raise HTTPException(409, "Đường dẫn truyện đã được sử dụng.") from exc
    logger.info("actor_id=%s action=create_story story_id=%s", admin.id, story.id)
    return StoryRecord.model_validate(story)


@router.put("/{story_id}")
def update_story(
    story_id: int, payload: StoryWrite, admin: Admin, session: Database
) -> StoryRecord:
    story = editorial.get_story(session, story_id, lock=True)
    if story is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    try:
        editorial.save_story(session, payload, admin.name, story)
    except IntegrityError as exc:
        raise HTTPException(409, "Đường dẫn truyện đã được sử dụng.") from exc
    logger.info("actor_id=%s action=update_story story_id=%s", admin.id, story.id)
    return StoryRecord.model_validate(story)


@router.get("/{story_id}/chapters")
def chapters(
    story_id: int,
    _admin: Admin,
    session: Database,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> Page[ChapterRecord]:
    if editorial.get_story(session, story_id) is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    rows = catalog.list_chapters(session, story_id, limit + 1, offset)
    return Page(
        items=[ChapterRecord.model_validate(chapter) for chapter in rows[:limit]],
        limit=limit,
        offset=offset,
        has_more=len(rows) > limit,
    )


@router.put("/{story_id}/chapters/{number}")
def update_chapter(
    story_id: int, number: int, payload: ChapterWrite, admin: Admin, session: Database
) -> ChapterRecord:
    if number != payload.number:
        raise HTTPException(422, "Số chương phải khớp với đường dẫn.")
    story = editorial.get_story(session, story_id, lock=True)
    if story is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    try:
        chapter = editorial.save_chapter(session, story, payload, admin.name)
    except IntegrityError as exc:
        raise HTTPException(409, "Đường dẫn chương đã được sử dụng.") from exc
    logger.info(
        "actor_id=%s action=save_chapter story_id=%s chapter=%s",
        admin.id,
        story_id,
        number,
    )
    return ChapterRecord.model_validate(chapter)


@router.put("/{story_id}/publication")
def publication(
    story_id: int, payload: Publication, admin: Admin, session: Database
) -> StoryRecord:
    story = editorial.get_story(session, story_id, lock=True)
    if story is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    try:
        editorial.set_publication(session, story, payload.published, admin.name)
    except editorial.EmptyStory as exc:
        raise HTTPException(422, "Cần ít nhất một chương trước khi xuất bản.") from exc
    logger.info(
        "actor_id=%s action=set_publication story_id=%s published=%s",
        admin.id,
        story_id,
        payload.published,
    )
    return StoryRecord.model_validate(story)


@router.put("/{story_id}/edition")
def publish_edition(
    story_id: int, payload: StoryEdition, admin: Admin, session: Database
) -> StoryRecord:
    story = editorial.get_story(session, story_id, lock=True)
    if story is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    try:
        editorial.save_story(session, payload.story, admin.name, story, commit=False)
        editorial.save_chapter(
            session, story, payload.chapter, admin.name, commit=False
        )
        editorial.set_publication(session, story, True, admin.name)
    except IntegrityError as exc:
        raise HTTPException(
            409, "Đường dẫn truyện hoặc chương đã được sử dụng."
        ) from exc
    logger.info("actor_id=%s action=publish_edition story_id=%s", admin.id, story_id)
    return StoryRecord.model_validate(story)


@router.get("/{story_id}/chapters/{number}/media")
def preview_media(
    story_id: int, number: int, response: Response, _admin: Admin, session: Database
) -> ChapterMedia:
    chapter = catalog.find_chapter_number(session, story_id, number)
    if chapter is None:
        raise HTTPException(404, "Không tìm thấy chương.")
    try:
        media = storage.chapter_media(chapter.audio_key, chapter.sync_key)
    except storage.StorageUnavailable as exc:
        raise HTTPException(503, "Kho âm thanh chưa sẵn sàng.") from exc
    response.headers["Cache-Control"] = "private, no-store"
    return media


@router.post("/{story_id}/chapters/{number}/upload")
def upload(
    story_id: int,
    number: Annotated[int, Path(gt=0, le=2147483647)],
    payload: MediaUploadRequest,
    response: Response,
    admin: Admin,
    session: Database,
) -> MediaUpload:
    if editorial.get_story(session, story_id) is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    try:
        result = storage.upload_url(story_id, number, payload)
    except storage.StorageUnavailable as exc:
        raise HTTPException(503, "Kho âm thanh chưa sẵn sàng.") from exc
    response.headers["Cache-Control"] = "private, no-store"
    logger.info(
        "actor_id=%s action=issue_upload story_id=%s chapter=%s kind=%s",
        admin.id,
        story_id,
        number,
        payload.kind,
    )
    return result


@router.post("/{story_id}/cover/upload")
def upload_cover(
    story_id: int,
    payload: CoverUploadRequest,
    response: Response,
    admin: Admin,
    session: Database,
) -> MediaUpload:
    if editorial.get_story(session, story_id) is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    try:
        result = storage.cover_upload_url(story_id, payload.sha256)
    except storage.StorageUnavailable as exc:
        raise HTTPException(503, "Kho ảnh bìa chưa sẵn sàng.") from exc
    response.headers["Cache-Control"] = "private, no-store"
    logger.info("actor_id=%s action=issue_cover_upload story_id=%s", admin.id, story_id)
    return result
