from fastapi import APIRouter, HTTPException, Response

from app.dependencies import Database, Member
from app.schemas import ChapterMedia
from app.services.catalog import find_chapter
from app.services.storage import StorageUnavailable, chapter_media

router = APIRouter(prefix="/v1/stories", tags=["media"])


@router.get("/{slug}/chapters/{chapter_slug}/media")
def media(
    slug: str, chapter_slug: str, response: Response, _user: Member, session: Database
) -> ChapterMedia:
    chapter = find_chapter(session, slug, chapter_slug)
    if chapter is None:
        raise HTTPException(404, "Không tìm thấy chương.")
    try:
        result = chapter_media(chapter.audio_key, chapter.sync_key)
    except StorageUnavailable as exc:
        raise HTTPException(503, "Kho âm thanh chưa sẵn sàng.") from exc
    response.headers["Cache-Control"] = "private, no-store"
    return result
