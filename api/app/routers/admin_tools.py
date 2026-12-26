import logging
from typing import Annotated, Literal
from uuid import UUID

from fastapi import APIRouter, HTTPException, Query, Response
from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app.admin_schemas import CoverUploadRequest, MediaUpload
from app.dependencies import Admin, Database
from app.models import MoodAudio
from app.schemas import Mood, Page
from app.services import admin_tools, storage

router = APIRouter(prefix="/v1/admin", tags=["admin"])
logger = logging.getLogger("uvicorn.error")
Role = Literal["member", "admin"]
ShortText = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)
]


class Overview(BaseModel):
    stories: int
    published: int
    chapters: int
    missing_audio: int
    stale_audio: int


class AccountChange(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role: Role
    is_locked: bool


class AccountView(AccountChange):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    name: str


class MoodAudioWrite(CoverUploadRequest):
    title: ShortText = Field(max_length=160)
    source: ShortText
    license_note: ShortText


class MoodAudioView(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    mood: Mood
    title: str
    source: str
    license_note: str


class MoodPreview(BaseModel):
    url: str


@router.get("/overview")
def overview(_admin: Admin, session: Database) -> Overview:
    return Overview.model_validate(admin_tools.overview(session))


@router.get("/users")
def users(
    _admin: Admin,
    session: Database,
    q: Annotated[str, Query(max_length=320)] = "",
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> Page[AccountView]:
    records = admin_tools.accounts(session, q.strip(), limit + 1, offset)
    return Page(
        items=[AccountView.model_validate(row) for row in records[:limit]],
        limit=limit,
        offset=offset,
        has_more=len(records) > limit,
    )


@router.patch("/users/{user_id}")
def update_user(
    user_id: UUID, payload: AccountChange, admin: Admin, session: Database
) -> AccountView:
    actor_id = admin.id
    try:
        record = admin_tools.change_account(
            session, actor_id, user_id, payload.role, payload.is_locked
        )
    except admin_tools.AccountConflict as exc:
        raise HTTPException(
            409, "Phải giữ ít nhất một quản trị viên đang hoạt động."
        ) from exc
    except PermissionError as exc:
        raise HTTPException(403, "Bạn cần quyền quản trị.") from exc
    if record is None:
        raise HTTPException(404, "Không tìm thấy tài khoản.")
    logger.info(
        "actor_id=%s action=update_account target_id=%s role=%s locked=%s",
        actor_id,
        user_id,
        payload.role,
        payload.is_locked,
    )
    return AccountView.model_validate(record)


@router.get("/mood-audio")
def list_mood_audio(_admin: Admin, session: Database) -> list[MoodAudioView]:
    return [
        MoodAudioView.model_validate(row) for row in admin_tools.mood_audio(session)
    ]


@router.post("/mood-audio/{mood}/upload")
def mood_upload(
    mood: Mood, payload: CoverUploadRequest, response: Response, _admin: Admin
) -> MediaUpload:
    response.headers["Cache-Control"] = "private, no-store"
    try:
        return storage.sign_upload(
            storage.mood_audio_key(mood, payload.sha256), "audio/mpeg", "write"
        )
    except storage.StorageUnavailable as exc:
        raise HTTPException(503, "Kho âm thanh chưa sẵn sàng.") from exc


@router.put("/mood-audio/{mood}")
def save_audio(
    mood: Mood, payload: MoodAudioWrite, admin: Admin, session: Database
) -> MoodAudioView:
    key = storage.mood_audio_key(mood, payload.sha256)
    try:
        storage.check_mood_audio(key)
    except storage.ObjectMissing as exc:
        raise HTTPException(422, "Chưa tìm thấy tệp MP3 hợp lệ trong kho.") from exc
    except storage.StorageUnavailable as exc:
        raise HTTPException(503, "Kho âm thanh chưa sẵn sàng.") from exc
    record = admin_tools.save_mood_audio(
        session,
        MoodAudio(mood=mood, object_key=key, **payload.model_dump(exclude={"sha256"})),
    )
    logger.info("actor_id=%s action=save_mood_audio mood=%s", admin.id, mood)
    return MoodAudioView.model_validate(record)


@router.get("/mood-audio/{mood}/preview")
def preview(
    mood: Mood, response: Response, _admin: Admin, session: Database
) -> MoodPreview:
    response.headers["Cache-Control"] = "private, no-store"
    record = session.get(MoodAudio, mood)
    if record is None:
        raise HTTPException(404, "Mood này chưa có tệp âm thanh.")
    try:
        url = storage.chapter_media(record.object_key, None).audio_url
    except storage.StorageUnavailable as exc:
        raise HTTPException(503, "Kho âm thanh chưa sẵn sàng.") from exc
    assert url is not None
    return MoodPreview(url=url)
