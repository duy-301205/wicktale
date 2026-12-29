from datetime import UTC, datetime

from sqlalchemy import exists, func, or_, select
from sqlalchemy.orm import Session

from app.admin_schemas import ChapterWrite, StoryWrite
from app.classification import StoryClassification
from app.models import Chapter, Story


class EmptyStory(Exception):
    pass


def list_stories(
    session: Session,
    limit: int,
    offset: int,
    status: str | None = None,
    search: str = "",
) -> list[Story]:
    query = select(Story)
    if search:
        query = query.where(
            or_(
                Story.title.icontains(search, autoescape=True),
                Story.author.icontains(search, autoescape=True),
            )
        )
    if status == "published":
        query = query.where(Story.published_at.is_not(None), Story.hidden_at.is_(None))
    elif status == "hidden":
        query = query.where(Story.hidden_at.is_not(None))
    elif status == "draft":
        query = query.where(Story.published_at.is_(None), Story.hidden_at.is_(None))
    return list(
        session.scalars(query.order_by(Story.id.desc()).offset(offset).limit(limit))
    )


def story_status_counts(session: Session) -> dict[str, int]:
    all_count, published, draft, hidden = session.execute(
        select(
            func.count(),
            func.count().filter(
                Story.published_at.is_not(None), Story.hidden_at.is_(None)
            ),
            func.count().filter(
                Story.published_at.is_(None), Story.hidden_at.is_(None)
            ),
            func.count().filter(Story.hidden_at.is_not(None)),
        ).select_from(Story)
    ).one()
    return {"all": all_count, "published": published, "draft": draft, "hidden": hidden}


def stories_with_audio(session: Session, story_ids: list[int]) -> set[int]:
    return set(
        session.scalars(
            select(Chapter.story_id)
            .where(Chapter.story_id.in_(story_ids), Chapter.audio_key.is_not(None))
            .distinct()
        )
    )


def get_story(session: Session, story_id: int, lock: bool = False) -> Story | None:
    return session.get(Story, story_id, with_for_update=lock)


def touch_story(story: Story, actor_name: str) -> None:
    story.updated_at = datetime.now(UTC)
    story.updated_by = actor_name


def save_story(
    session: Session,
    payload: StoryWrite,
    actor_name: str,
    story: Story | None = None,
    *,
    commit: bool = True,
) -> Story:
    if story is None:
        story = Story(**payload.model_dump())
        session.add(story)
    else:
        optional_updates = {"cover_key", *StoryClassification.model_fields}
        exclude = optional_updates - payload.model_fields_set
        for name, value in payload.model_dump(exclude=exclude).items():
            setattr(story, name, value)
    touch_story(story, actor_name)
    if commit:
        session.commit()
    return story


def save_chapter(
    session: Session,
    story: Story,
    payload: ChapterWrite,
    actor_name: str,
    *,
    commit: bool = True,
) -> Chapter:
    chapter = session.scalar(
        select(Chapter).where(
            Chapter.story_id == story.id, Chapter.number == payload.number
        )
    )
    attributes = payload.model_dump()
    if chapter is None:
        chapter = Chapter(story_id=story.id, **attributes)
        session.add(chapter)
    else:
        if (
            chapter.audio_key != payload.audio_key
            or chapter.sync_key != payload.sync_key
        ):
            chapter.audio_stale = False
        elif chapter.audio_key and [row.get("text") for row in chapter.segments] != [
            row["text"] for row in attributes["segments"]
        ]:
            chapter.audio_stale = True
        for name, value in attributes.items():
            setattr(chapter, name, value)
    touch_story(story, actor_name)
    if commit:
        session.commit()
    return chapter


def set_publication(
    session: Session, story: Story, published: bool, actor_name: str
) -> None:
    if published and not session.scalar(
        select(exists().where(Chapter.story_id == story.id))
    ):
        raise EmptyStory

    if published and story.published_at is None:
        story.published_at = session.execute(select(func.now())).scalar_one()
        story.hidden_at = None
    elif not published:
        if story.published_at is not None:
            story.hidden_at = datetime.now(UTC)
        story.published_at = None
    touch_story(story, actor_name)
    session.commit()
