from uuid import UUID

from sqlalchemy import func, or_, select, text
from sqlalchemy.orm import Session

from app.models import Chapter, MoodAudio, Story, User


class AccountConflict(Exception):
    pass


def overview(session: Session) -> dict[str, int]:
    story_counts = session.execute(
        select(
            func.count(),
            func.count().filter(
                Story.published_at.is_not(None), Story.hidden_at.is_(None)
            ),
        ).select_from(Story)
    ).one()
    chapter_counts = session.execute(
        select(
            func.count(),
            func.count().filter(
                or_(Chapter.audio_key.is_(None), Chapter.sync_key.is_(None))
            ),
            func.count().filter(
                Chapter.audio_stale,
                Chapter.audio_key.is_not(None),
                Chapter.sync_key.is_not(None),
            ),
        ).select_from(Chapter)
    ).one()
    return dict(
        zip(
            ("stories", "published", "chapters", "missing_audio", "stale_audio"),
            (*story_counts, *chapter_counts),
            strict=True,
        )
    )


def accounts(session: Session, query: str, limit: int, offset: int) -> list[User]:
    statement = select(User).order_by(User.email, User.id).limit(limit).offset(offset)
    if query:
        statement = statement.where(
            or_(
                User.email.icontains(query, autoescape=True),
                User.name.icontains(query, autoescape=True),
            )
        )
    return list(session.scalars(statement))


def change_account(
    session: Session, actor_id: UUID, user_id: UUID, role: str, is_locked: bool
) -> User | None:
    # Serialize role and lock changes so two admins cannot remove each other concurrently.
    session.execute(text("LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE"))
    actor = session.get(User, actor_id, populate_existing=True)
    if actor is None or actor.role != "admin" or actor.is_locked:
        raise PermissionError
    user = session.get(User, user_id, populate_existing=True)
    if user is None:
        return None
    if user.role == "admin" and not user.is_locked and (role != "admin" or is_locked):
        count = session.scalar(
            select(func.count())
            .select_from(User)
            .where(User.role == "admin", User.is_locked.is_(False))
        )
        if count == 1:
            raise AccountConflict
    user.role = role
    user.is_locked = is_locked
    session.commit()
    return user


def mood_audio(session: Session) -> list[MoodAudio]:
    return list(session.scalars(select(MoodAudio).order_by(MoodAudio.mood)))


def save_mood_audio(session: Session, entry: MoodAudio) -> MoodAudio:
    from sqlalchemy.dialects.postgresql import insert

    values = {
        column: getattr(entry, column)
        for column in ("mood", "title", "source", "license_note", "object_key")
    }
    create = insert(MoodAudio).values(**values)
    record = session.scalars(
        create.on_conflict_do_update(
            index_elements=[MoodAudio.mood],
            set_={key: value for key, value in values.items() if key != "mood"},
        ).returning(MoodAudio)
    ).one()
    session.commit()
    return record
