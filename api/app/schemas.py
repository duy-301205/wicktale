from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.classification import StoryClassification

Mood = Literal["folk", "noir", "horror", "classic", "drama"]
RightsType = Literal["public_domain", "original", "licensed"]


class Page[Item](BaseModel):
    items: list[Item]
    limit: int
    offset: int
    has_more: bool


class StorySummary(StoryClassification):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title: str
    author: str
    genre_id: str
    mood: Mood
    summary: str
    rights_type: RightsType
    source_note: str
    translator: str | None
    cover_note: str | None
    cover_key: str | None


class CatalogStory(StorySummary):
    views_count: int
    comments_count: int
    chapter_count: int


class StoryCounts(BaseModel):
    views_count: int
    comments_count: int


class ChapterSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    number: int
    title: str
    duration_seconds: float
    voice: str | None
    is_synthetic_voice: bool
    has_audio: bool


class SyncSegment(BaseModel):
    id: str = Field(min_length=1, max_length=120)
    text: str = Field(min_length=1)
    startTime: float
    endTime: float


class ChapterContent(ChapterSummary):
    segments: list[SyncSegment]


class ChapterMedia(BaseModel):
    audio_url: str | None
    sync_url: str | None
    expires_in: int | None


class BookReviewSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    book_title: str
    book_author: str
    review_title: str
    summary: str
    duration_seconds: float
    voice: str | None
    is_synthetic_voice: bool
    has_audio: bool
    cover_key: str | None
    published_at: datetime | None


class BookReviewDetail(BookReviewSummary):
    who_is_it_for: str
    segments: list[SyncSegment]
    affiliate_url: str | None
    affiliate_label: str | None
