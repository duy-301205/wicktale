from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session

from app.models import Chapter, Story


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
) -> list[Story]:
    query = published_stories()
    if mood is not None:
        query = query.where(Story.mood == mood)
    if genre_id is not None:
        query = query.where(Story.genre_id == genre_id)
    if format is not None:
        query = query.where(Story.format == format)
    if origin is not None:
        query = query.where(Story.origin == origin)
    return list(
        session.scalars(
            query.order_by(Story.published_at.desc(), Story.id.desc())
            .offset(offset)
            .limit(limit)
        )
    )


def find_story(session: Session, slug: str) -> Story | None:
    return session.scalar(published_stories().where(Story.slug == slug))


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
