from typing import Annotated, Literal, Self

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.classification import StoryClassification
from app.schemas import Mood, RightsType, SyncSegment

Slug = Annotated[
    str, Field(min_length=1, max_length=160, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
]
ObjectKey = Annotated[str, Field(min_length=1, max_length=1024)]


class StoryWrite(StoryClassification):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    slug: Slug
    title: str = Field(min_length=1, max_length=255)
    author: str = Field(min_length=1, max_length=255)
    genre_id: str = Field(min_length=1, max_length=60)
    mood: Mood
    summary: str = Field(min_length=1, max_length=10000)
    rights_type: RightsType
    source_note: str = Field(min_length=1, max_length=4000)
    translator: str | None = Field(default=None, max_length=255)
    cover_key: ObjectKey | None = None
    cover_note: str | None = Field(default=None, max_length=4000)


class ChapterWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    slug: Slug
    title: str = Field(min_length=1, max_length=255)
    number: int = Field(gt=0, le=2147483647)
    duration_seconds: float = Field(ge=0, allow_inf_nan=False)
    voice: str | None = Field(default=None, max_length=120)
    is_synthetic_voice: bool = False
    segments: list[SyncSegment] = Field(min_length=1, max_length=10000)
    audio_key: ObjectKey | None = None
    sync_key: ObjectKey | None = None

    @model_validator(mode="after")
    def check_timeline(self) -> Self:
        previous_end = 0.0
        ids: set[str] = set()
        for segment in self.segments:
            if segment.id in ids:
                raise ValueError("Mã đoạn phải duy nhất trong chương.")
            if not (
                previous_end
                <= segment.startTime
                <= segment.endTime
                <= self.duration_seconds
            ):
                raise ValueError("Mốc thời gian của các đoạn không hợp lệ.")
            ids.add(segment.id)
            previous_end = segment.endTime
        return self


class MediaUploadRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["audio", "sync"]
    sha256: str = Field(pattern=r"^[0-9a-f]{64}$")


class CoverUploadRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    sha256: str = Field(pattern=r"^[0-9a-f]{64}$")


class MediaUpload(BaseModel):
    key: str
    url: str
    expires_in: int
    content_type: str


class BookReviewWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    slug: Slug
    book_title: str = Field(min_length=1, max_length=255)
    book_author: str = Field(min_length=1, max_length=255)
    review_title: str = Field(min_length=1, max_length=255)
    summary: str = Field(min_length=1, max_length=5000)
    who_is_it_for: str = Field(min_length=1, max_length=5000)
    duration_seconds: float = Field(ge=0, allow_inf_nan=False)
    voice: str | None = Field(default=None, max_length=120)
    is_synthetic_voice: bool = False
    segments: list[SyncSegment] = Field(min_length=1, max_length=10000)
    audio_key: ObjectKey | None = None
    sync_key: ObjectKey | None = None
    cover_key: ObjectKey | None = None
    affiliate_url: str | None = Field(default=None, max_length=2000)
    affiliate_label: str | None = Field(default=None, max_length=120)

    @model_validator(mode="after")
    def validate_review_fields(self) -> Self:
        previous_end = 0.0
        ids: set[str] = set()
        for segment in self.segments:
            if segment.id in ids:
                raise ValueError("Mã đoạn phải duy nhất trong bài review.")
            if not (
                previous_end
                <= segment.startTime
                <= segment.endTime
                <= self.duration_seconds
            ):
                raise ValueError("Mốc thời gian của các đoạn không hợp lệ.")
            ids.add(segment.id)
            previous_end = segment.endTime

        if self.affiliate_url is not None:
            normalized = self.affiliate_url.strip()
            if not normalized:
                self.affiliate_url = None
            elif not normalized.startswith(("https://", "http://")):
                raise ValueError("Liên kết affiliate phải bắt đầu bằng http:// hoặc https://.")
        return self
