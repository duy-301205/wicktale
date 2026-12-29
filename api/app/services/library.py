from uuid import UUID

from sqlalchemy import Select, delete, func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session, load_only

from app.models import Bookmark, Chapter, Progress, Story


def get_progress(session: Session, user_id: UUID, story_id: int) -> Progress | None:
    return session.get(Progress, (user_id, story_id))


def save_progress(
    session: Session,
    user_id: UUID,
    chapter: Chapter,
    segment_id: str | None,
    position_seconds: float,
    completed: bool,
) -> Progress:
    statement = insert(Progress).values(
        story_id=chapter.story_id,
        user_id=user_id,
        chapter_number=chapter.number,
        segment_id=segment_id,
        position_seconds=position_seconds,
        completed=completed,
    )
    upsert = statement.on_conflict_do_update(
        index_elements=[Progress.user_id, Progress.story_id],
        set_={
            "chapter_number": statement.excluded.chapter_number,
            "segment_id": statement.excluded.segment_id,
            "position_seconds": statement.excluded.position_seconds,
            "completed": statement.excluded.completed,
            "updated_at": func.clock_timestamp(),
        },
    ).returning(Progress)
    progress = session.scalars(
        upsert, execution_options={"populate_existing": True}
    ).one()
    session.commit()
    return progress


def library_query(user_id: UUID) -> Select[Story, Progress, bool, Chapter]:
    return (
        select(Story, Progress, Bookmark.user_id.is_not(None), Chapter)
        .select_from(Story)
        .outerjoin(
            Progress, (Progress.story_id == Story.id) & (Progress.user_id == user_id)
        )
        .outerjoin(
            Bookmark, (Bookmark.story_id == Story.id) & (Bookmark.user_id == user_id)
        )
        .outerjoin(
            Chapter,
            (Chapter.story_id == Story.id)
            & (Chapter.number == Progress.chapter_number),
        )
        .where(
            Story.published_at <= func.now(),
            Progress.user_id.is_not(None) | Bookmark.user_id.is_not(None),
        )
    )


def library_counts(session: Session, user_id: UUID) -> dict[str, int]:
    total, saved, reading, completed = session.execute(
        library_query(user_id).with_only_columns(
            func.count(),
            func.count().filter(Bookmark.user_id.is_not(None)),
            func.count().filter(Progress.completed.is_(False)),
            func.count().filter(Progress.completed.is_(True)),
        )
    ).one()
    return {"all": total, "saved": saved, "reading": reading, "completed": completed}


def list_library(
    session: Session, user_id: UUID, limit: int, offset: int, status: str | None
) -> list[tuple[Story, Progress | None, bool, Chapter | None]]:
    query = library_query(user_id).options(
        load_only(
            Chapter.slug,
            Chapter.number,
            Chapter.title,
            Chapter.duration_seconds,
            Chapter.voice,
            Chapter.is_synthetic_voice,
            Chapter.audio_key,
        )
    )
    if status == "saved":
        query = query.where(Bookmark.user_id.is_not(None))
    elif status == "completed":
        query = query.where(Progress.completed.is_(True))
    elif status == "reading":
        query = query.where(Progress.completed.is_(False))
    latest_activity = (
        Progress.updated_at
        if status == "reading"
        else func.greatest(Progress.updated_at, Bookmark.created_at)
    )
    query = query.order_by(latest_activity.desc(), Story.id.desc())
    return [
        (story, progress, saved, chapter)
        for story, progress, saved, chapter in session.execute(
            query.offset(offset).limit(limit)
        )
    ]


def is_saved(session: Session, user_id: UUID, story_id: int) -> bool:
    return session.get(Bookmark, (user_id, story_id)) is not None


def set_bookmark(session: Session, user_id: UUID, story_id: int, saved: bool) -> None:
    if saved:
        session.execute(
            insert(Bookmark)
            .values(user_id=user_id, story_id=story_id)
            .on_conflict_do_nothing()
        )
    else:
        session.execute(
            delete(Bookmark).where(
                Bookmark.user_id == user_id, Bookmark.story_id == story_id
            )
        )
    session.commit()
