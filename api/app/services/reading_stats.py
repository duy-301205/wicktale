from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.models import ListeningSession, Progress, Story


def read_stats(session: Session, user_id: UUID) -> tuple[int, int, int]:
    progress = (
        select(
            func.count().filter(Progress.completed.is_(False)).label("reading_count"),
            func.count().filter(Progress.completed.is_(True)).label("completed_count"),
        )
        .select_from(Progress)
        .join(Story, Progress.story_id == Story.id)
        .where(Progress.user_id == user_id, Story.published_at <= func.now())
        .subquery()
    )
    listening = (
        select(func.coalesce(func.sum(ListeningSession.elapsed_ms), 0))
        .where(ListeningSession.user_id == user_id)
        .scalar_subquery()
    )
    reading, completed, elapsed_ms = session.execute(
        select(progress.c.reading_count, progress.c.completed_count, listening)
    ).one()
    return int(reading), int(completed), int(elapsed_ms)


def record_listening(
    session: Session, user_id: UUID, session_id: UUID, elapsed_ms: int
) -> None:
    snapshot = insert(ListeningSession).values(
        user_id=user_id, session_id=session_id, elapsed_ms=elapsed_ms
    )
    session.execute(
        snapshot.on_conflict_do_update(
            index_elements=[ListeningSession.user_id, ListeningSession.session_id],
            set_={"elapsed_ms": snapshot.excluded.elapsed_ms},
            where=snapshot.excluded.elapsed_ms > ListeningSession.elapsed_ms,
        )
    )
    session.commit()
