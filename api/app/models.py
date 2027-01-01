from datetime import date, datetime
from uuid import UUID

from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    String,
    Text,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"
    __table_args__ = (CheckConstraint("role IN ('member', 'admin')", name="user_role"),)

    id: Mapped[UUID] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(320))
    name: Mapped[str] = mapped_column(String(100))
    bio: Mapped[str | None] = mapped_column(Text)
    role: Mapped[str] = mapped_column(String(10), server_default="member")
    is_locked: Mapped[bool] = mapped_column(server_default=text("false"))


class MoodAudio(Base):
    __tablename__ = "mood_audio"

    mood: Mapped[str] = mapped_column(String(20), primary_key=True)
    title: Mapped[str] = mapped_column(String(160))
    source: Mapped[str] = mapped_column(String(500))
    license_note: Mapped[str] = mapped_column(String(500))
    object_key: Mapped[str] = mapped_column(Text)


class Story(Base):
    __tablename__ = "stories"
    __table_args__ = (
        CheckConstraint(
            "mood IN ('folk', 'noir', 'horror', 'classic', 'drama')", name="story_mood"
        ),
        CheckConstraint(
            "rights_type IN ('public_domain', 'original', 'licensed')",
            name="story_rights",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True)
    title: Mapped[str] = mapped_column(String(255))
    author: Mapped[str] = mapped_column(String(255))
    genre_id: Mapped[str] = mapped_column(String(60), index=True)
    format: Mapped[str | None] = mapped_column(String(20))
    origin: Mapped[str | None] = mapped_column(String(20))
    country: Mapped[str | None] = mapped_column(String(100))
    publication_year: Mapped[int | None]
    literary_period: Mapped[str | None] = mapped_column(String(100))
    mood: Mapped[str] = mapped_column(String(20))
    summary: Mapped[str] = mapped_column(Text)
    rights_type: Mapped[str] = mapped_column(String(20))
    source_note: Mapped[str] = mapped_column(Text)
    translator: Mapped[str | None] = mapped_column(String(255))
    cover_key: Mapped[str | None] = mapped_column(Text)
    cover_note: Mapped[str | None] = mapped_column(Text)
    published_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), index=True
    )
    hidden_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    updated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    updated_by: Mapped[str | None] = mapped_column(String(100))


class StoryView(Base):
    __tablename__ = "story_views"

    story_id: Mapped[int] = mapped_column(
        ForeignKey("stories.id", ondelete="CASCADE"), primary_key=True
    )
    visitor_id: Mapped[UUID] = mapped_column(primary_key=True)
    viewed_on: Mapped[date] = mapped_column(primary_key=True)


class Chapter(Base):
    __tablename__ = "chapters"
    __table_args__ = (
        UniqueConstraint("story_id", "slug"),
        UniqueConstraint("story_id", "number"),
        CheckConstraint("number > 0 AND duration_seconds >= 0", name="chapter_values"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    story_id: Mapped[int] = mapped_column(ForeignKey("stories.id", ondelete="CASCADE"))
    slug: Mapped[str] = mapped_column(String(160))
    number: Mapped[int]
    title: Mapped[str] = mapped_column(String(255))
    duration_seconds: Mapped[float] = mapped_column(server_default=text("0"))
    voice: Mapped[str | None] = mapped_column(String(120))
    is_synthetic_voice: Mapped[bool] = mapped_column(server_default=text("false"))
    segments: Mapped[list[dict[str, object]]] = mapped_column(
        JSONB, server_default=text("'[]'")
    )
    audio_key: Mapped[str | None] = mapped_column(Text)
    sync_key: Mapped[str | None] = mapped_column(Text)
    audio_stale: Mapped[bool] = mapped_column(server_default=text("false"))

    @property
    def has_audio(self) -> bool:
        return bool(self.audio_key)


class Progress(Base):
    __tablename__ = "progress"
    __table_args__ = (
        ForeignKeyConstraint(
            ["story_id", "chapter_number"],
            ["chapters.story_id", "chapters.number"],
            ondelete="CASCADE",
        ),
        CheckConstraint("position_seconds >= 0", name="progress_position"),
    )

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    story_id: Mapped[int] = mapped_column(primary_key=True)
    chapter_number: Mapped[int]
    segment_id: Mapped[str | None] = mapped_column(String(120))
    position_seconds: Mapped[float]
    completed: Mapped[bool] = mapped_column(server_default=text("false"))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


class ListeningSession(Base):
    __tablename__ = "listening_sessions"
    __table_args__ = (
        CheckConstraint("elapsed_ms > 0", name="listening_elapsed_positive"),
    )

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    session_id: Mapped[UUID] = mapped_column(primary_key=True)
    elapsed_ms: Mapped[int] = mapped_column(BigInteger)


class ReadingSession(Base):
    __tablename__ = "reading_sessions"
    __table_args__ = (
        CheckConstraint("elapsed_ms > 0", name="reading_elapsed_positive"),
    )

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    session_id: Mapped[UUID] = mapped_column(primary_key=True)
    elapsed_ms: Mapped[int] = mapped_column(BigInteger)


class DailyActivity(Base):
    __tablename__ = "daily_activity"
    __table_args__ = (
        CheckConstraint(
            "reading_ms >= 0 AND listening_ms >= 0 AND reading_ms + listening_ms > 0",
            name="daily_activity_positive",
        ),
    )

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    activity_date: Mapped[date] = mapped_column(primary_key=True)
    reading_ms: Mapped[int] = mapped_column(BigInteger)
    listening_ms: Mapped[int] = mapped_column(BigInteger)


class Bookmark(Base):
    __tablename__ = "bookmarks"

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), primary_key=True
    )
    story_id: Mapped[int] = mapped_column(
        ForeignKey("stories.id", ondelete="CASCADE"), primary_key=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


class Comment(Base):
    __tablename__ = "comments"

    id: Mapped[int] = mapped_column(primary_key=True)
    story_id: Mapped[int] = mapped_column(
        ForeignKey("stories.id", ondelete="CASCADE"), index=True
    )
    author_id: Mapped[UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    content: Mapped[str] = mapped_column(String(2000))
    hidden_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )


class BookReview(Base):
    __tablename__ = "book_reviews"
    __table_args__ = (
        CheckConstraint("duration_seconds >= 0", name="book_review_duration"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(160), unique=True)
    book_title: Mapped[str] = mapped_column(String(255))
    book_author: Mapped[str] = mapped_column(String(255))
    review_title: Mapped[str] = mapped_column(String(255))
    summary: Mapped[str] = mapped_column(Text)
    who_is_it_for: Mapped[str] = mapped_column(Text)
    duration_seconds: Mapped[float] = mapped_column(server_default=text("0"))
    voice: Mapped[str | None] = mapped_column(String(120))
    is_synthetic_voice: Mapped[bool] = mapped_column(server_default=text("false"))
    segments: Mapped[list[dict[str, object]]] = mapped_column(
        JSONB, server_default=text("'[]'")
    )
    audio_key: Mapped[str | None] = mapped_column(Text)
    sync_key: Mapped[str | None] = mapped_column(Text)
    cover_key: Mapped[str | None] = mapped_column(Text)
    affiliate_url: Mapped[str | None] = mapped_column(Text)
    affiliate_label: Mapped[str | None] = mapped_column(String(120))
    published_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), index=True
    )
    hidden_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    updated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    updated_by: Mapped[str | None] = mapped_column(String(100))

    @property
    def has_audio(self) -> bool:
        return bool(self.audio_key)
