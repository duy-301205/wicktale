from datetime import date, datetime, timedelta, timezone
from uuid import UUID

from sqlalchemy import func, select, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.models import DailyActivity, ListeningSession, Progress, ReadingSession, Story

ACTIVITY_TIMEZONE = timezone(timedelta(hours=7))
DAILY_GOAL_SECONDS = 20 * 60


def activity_date() -> date:
    return datetime.now(ACTIVITY_TIMEZONE).date()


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


def read_daily_activity(
    session: Session, user_id: UUID, today: date
) -> tuple[int, int, int]:
    rows = session.execute(
        select(
            DailyActivity.activity_date,
            DailyActivity.reading_ms,
            DailyActivity.listening_ms,
        )
        .where(DailyActivity.user_id == user_id, DailyActivity.activity_date <= today)
        .order_by(DailyActivity.activity_date.desc())
        .execution_options(yield_per=32)
    )
    reading_ms = listening_ms = streak = 0
    expected = today
    try:
        for day, reading, listening in rows:
            if day == today:
                reading_ms, listening_ms = reading, listening
            elif streak == 0:
                expected = today - timedelta(days=1)
            if day != expected:
                break
            streak += 1
            expected -= timedelta(days=1)
    finally:
        rows.close()
    return reading_ms, listening_ms, streak


def record_activity(
    session: Session,
    user_id: UUID,
    session_id: UUID,
    elapsed_ms: int,
    session_model: type[ReadingSession] | type[ListeningSession],
) -> None:
    today = activity_date()
    snapshot = insert(session_model).values(
        user_id=user_id, session_id=session_id, elapsed_ms=elapsed_ms
    )
    inserted = session.scalar(
        snapshot.on_conflict_do_nothing().returning(session_model.elapsed_ms)
    )
    delta = elapsed_ms
    if inserted is None:
        # Lock the cursor before computing the delta so overlapping reports count once.
        identity = (
            session_model.user_id == user_id,
            session_model.session_id == session_id,
        )
        previous = session.scalars(
            select(session_model.elapsed_ms).where(*identity).with_for_update()
        ).one()
        delta -= previous
        if delta <= 0:
            session.commit()
            return
        session.execute(
            update(session_model).where(*identity).values(elapsed_ms=elapsed_ms)
        )

    daily = insert(DailyActivity).values(
        user_id=user_id,
        activity_date=today,
        reading_ms=delta if session_model is ReadingSession else 0,
        listening_ms=delta if session_model is ListeningSession else 0,
    )
    session.execute(
        daily.on_conflict_do_update(
            index_elements=[DailyActivity.user_id, DailyActivity.activity_date],
            set_={
                "reading_ms": DailyActivity.reading_ms + daily.excluded.reading_ms,
                "listening_ms": DailyActivity.listening_ms
                + daily.excluded.listening_ms,
            },
        )
    )
    session.commit()
