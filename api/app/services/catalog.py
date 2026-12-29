from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy import Select, exists, func, or_, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.models import Chapter, Story, StoryView
from app.schemas import CatalogStory, StoryCounts, StorySummary
from app.services.comments import public_counts


def published_stories() -> Select[Story]:
    return select(Story).where(Story.published_at <= func.now())


def list_stories(
    session: Session,
    limit: int,
    offset: int,
    mood: str | None,
    genre_id: str | None,
    format: str | None = None,
    origin: str | None = None,
    search: str = "",
    has_audio: bool | None = None,
) -> list[Story]:
    query = published_stories()
    if mood is not None:
        query = query.where(Story.mood == mood)
    if genre_id is not None:
        legacy = {"dan-gian": "co-tich", "hien-thuc-xa-hoi": "hien-thuc"}.get(genre_id)
        query = query.where(
            Story.genre_id.in_([genre_id, legacy])
            if legacy
            else Story.genre_id == genre_id
        )
    if format is not None:
        query = query.where(Story.format == format)
    if origin is not None:
        query = query.where(Story.origin == origin)
    if has_audio is not None:
        audio_exists = exists(
            select(1).where(Chapter.story_id == Story.id, Chapter.audio_key.is_not(None))
        )
        query = query.where(audio_exists if has_audio else ~audio_exists)
    if search:
        query = query.where(
            or_(
                Story.title.icontains(search, autoescape=True),
                Story.author.icontains(search, autoescape=True),
                Story.summary.icontains(search, autoescape=True),
            )
        )
    return list(
        session.scalars(
            query.order_by(Story.published_at.desc(), Story.id.desc())
            .offset(offset)
            .limit(limit)
        )
    )


def find_story(session: Session, slug: str) -> Story | None:
    return session.scalar(published_stories().where(Story.slug == slug))


def catalog_entries(session: Session, stories: list[Story]) -> list[CatalogStory]:
    if not stories:
        return []
    ids = [story.id for story in stories]
    counts = story_counts(session, ids)
    chapters = {
        story_id: count
        for story_id, count in session.execute(
            select(Chapter.story_id, func.count())
            .where(Chapter.story_id.in_(ids))
            .group_by(Chapter.story_id)
        )
    }
    return [
        CatalogStory(
            **StorySummary.model_validate(story).model_dump(),
            **counts[story.id].model_dump(),
            chapter_count=chapters.get(story.id, 0),
        )
        for story in stories
    ]


def story_counts(session: Session, ids: list[int]) -> dict[int, StoryCounts]:
    views = dict(
        session.execute(
            select(StoryView.story_id, func.count())
            .where(StoryView.story_id.in_(ids))
            .group_by(StoryView.story_id)
        )
        .tuples()
        .all()
    )
    comments = public_counts(session, ids)
    return {
        story_id: StoryCounts(
            views_count=views.get(story_id, 0), comments_count=comments.get(story_id, 0)
        )
        for story_id in ids
    }


def record_view(session: Session, slug: str, visitor_id: UUID) -> StoryCounts | None:
    story_id = session.scalar(
        published_stories()
        .with_only_columns(Story.id)
        .where(Story.slug == slug)
        .with_for_update(read=True, key_share=True)
    )
    if story_id is None:
        return None
    session.execute(
        insert(StoryView)
        .values(
            story_id=story_id, visitor_id=visitor_id, viewed_on=datetime.now(UTC).date()
        )
        .on_conflict_do_nothing()
    )
    session.commit()
    return story_counts(session, [story_id])[story_id]


def list_chapters(
    session: Session, story_id: int, limit: int, offset: int
) -> list[Chapter]:
    query = select(Chapter).where(Chapter.story_id == story_id).order_by(Chapter.number)
    return list(session.scalars(query.offset(offset).limit(limit)))


def find_chapter(
    session: Session, story_slug: str, chapter_slug: str
) -> Chapter | None:
    return session.scalar(
        select(Chapter)
        .join(Story)
        .where(
            Story.slug == story_slug,
            Story.published_at <= func.now(),
            Chapter.slug == chapter_slug,
        )
    )


def find_chapter_number(session: Session, story_id: int, number: int) -> Chapter | None:
    return session.scalar(
        select(Chapter).where(Chapter.story_id == story_id, Chapter.number == number)
    )
