import logging
from datetime import datetime
from typing import Annotated, Literal

from fastapi import APIRouter, HTTPException, Query, Response
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError

from app.admin_schemas import (
    BookReviewWrite,
    CoverUploadRequest,
    MediaUpload,
    MediaUploadRequest,
)
from app.dependencies import Admin, Database
from app.schemas import BookReviewDetail, ChapterMedia, Page
from app.services import reviews, storage

router = APIRouter(prefix="/v1/admin/reviews", tags=["admin-reviews"])
logger = logging.getLogger("uvicorn.error")


class AdminReviewRecord(BookReviewDetail):
    audio_key: str | None
    sync_key: str | None
    hidden_at: datetime | None
    updated_at: datetime | None
    updated_by: str | None


class AdminReviewPage(Page[AdminReviewRecord]):
    counts: dict[str, int]


class Publication(BaseModel):
    published: bool


class Visibility(BaseModel):
    hidden: bool


@router.get("")
def list_admin_reviews(
    _admin: Admin,
    session: Database,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
    status: Literal["published", "draft", "hidden"] | None = None,
    q: Annotated[str, Query(max_length=255)] = "",
) -> AdminReviewPage:
    rows = reviews.list_admin_reviews(session, limit + 1, offset, status, q.strip())
    return AdminReviewPage(
        items=[AdminReviewRecord.model_validate(item) for item in rows[:limit]],
        limit=limit,
        offset=offset,
        has_more=len(rows) > limit,
        counts=reviews.review_status_counts(session),
    )


@router.get("/{review_id}")
def get_admin_review(
    review_id: int, _admin: Admin, session: Database
) -> AdminReviewRecord:
    row = reviews.get_review(session, review_id)
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài review.")
    return AdminReviewRecord.model_validate(row)


@router.post("", status_code=201)
def create_review(
    payload: BookReviewWrite, admin: Admin, session: Database
) -> AdminReviewRecord:
    try:
        row = reviews.save_review(session, payload, admin.name)
    except IntegrityError as exc:
        raise HTTPException(409, "Đường dẫn bài review đã được sử dụng.") from exc
    logger.info("actor_id=%s action=create_review review_id=%s", admin.id, row.id)
    return AdminReviewRecord.model_validate(row)


@router.put("/{review_id}")
def update_review(
    review_id: int, payload: BookReviewWrite, admin: Admin, session: Database
) -> AdminReviewRecord:
    row = reviews.get_review(session, review_id, lock=True)
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài review.")
    try:
        reviews.save_review(session, payload, admin.name, row)
    except IntegrityError as exc:
        raise HTTPException(409, "Đường dẫn bài review đã được sử dụng.") from exc
    logger.info("actor_id=%s action=update_review review_id=%s", admin.id, row.id)
    return AdminReviewRecord.model_validate(row)


@router.put("/{review_id}/publication")
def update_publication(
    review_id: int, payload: Publication, admin: Admin, session: Database
) -> AdminReviewRecord:
    row = reviews.get_review(session, review_id, lock=True)
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài review.")
    reviews.set_review_published(session, row, payload.published, admin.name)
    logger.info(
        "actor_id=%s action=publish_review review_id=%s published=%s",
        admin.id,
        row.id,
        payload.published,
    )
    return AdminReviewRecord.model_validate(row)


@router.put("/{review_id}/visibility")
def update_visibility(
    review_id: int, payload: Visibility, admin: Admin, session: Database
) -> AdminReviewRecord:
    row = reviews.get_review(session, review_id, lock=True)
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài review.")
    reviews.set_review_hidden(session, row, payload.hidden, admin.name)
    logger.info(
        "actor_id=%s action=hide_review review_id=%s hidden=%s",
        admin.id,
        row.id,
        payload.hidden,
    )
    return AdminReviewRecord.model_validate(row)


@router.delete("/{review_id}", status_code=204)
def remove_review(review_id: int, admin: Admin, session: Database) -> None:
    row = reviews.get_review(session, review_id, lock=True)
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài review.")
    reviews.delete_review(session, row)
    logger.info("actor_id=%s action=delete_review review_id=%s", admin.id, review_id)


@router.post("/{review_id}/media-upload")
def create_media_upload(
    review_id: int, payload: MediaUploadRequest, admin: Admin, session: Database
) -> MediaUpload:
    if reviews.get_review(session, review_id) is None:
        raise HTTPException(404, "Không tìm thấy bài review.")
    try:
        upload = storage.review_upload_url(review_id, payload)
    except storage.StorageUnavailable as exc:
        raise HTTPException(503, "Kho âm thanh chưa sẵn sàng.") from exc
    logger.info(
        "actor_id=%s action=review_media_upload review_id=%s kind=%s",
        admin.id,
        review_id,
        payload.kind,
    )
    return upload


@router.post("/{review_id}/cover-upload")
def create_cover_upload(
    review_id: int, payload: CoverUploadRequest, admin: Admin, session: Database
) -> MediaUpload:
    if reviews.get_review(session, review_id) is None:
        raise HTTPException(404, "Không tìm thấy bài review.")
    try:
        upload = storage.review_cover_upload_url(review_id, payload.sha256)
    except storage.StorageUnavailable as exc:
        raise HTTPException(503, "Kho ảnh bìa chưa sẵn sàng.") from exc
    logger.info("actor_id=%s action=review_cover_upload review_id=%s", admin.id, review_id)
    return upload


@router.get("/{review_id}/media")
def get_admin_media(
    review_id: int, response: Response, _admin: Admin, session: Database
) -> ChapterMedia:
    row = reviews.get_review(session, review_id)
    if row is None:
        raise HTTPException(404, "Không tìm thấy bài review.")
    try:
        result = storage.chapter_media(row.audio_key, row.sync_key)
    except storage.StorageUnavailable as exc:
        raise HTTPException(503, "Kho âm thanh chưa sẵn sàng.") from exc
    response.headers["Cache-Control"] = "private, no-store"
    return result
