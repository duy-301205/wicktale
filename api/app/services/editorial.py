from sqlalchemy import exists, func, select
from sqlalchemy.orm import Session

from app.admin_schemas import ChapterWrite, StoryWrite
from app.models import Chapter, Story


class EmptyStory(Exception):
    pass


def list_stories(session: Session, limit: int, offset: int) -> list[Story]:
    return list(
        session.scalars(
            select(Story).order_by(Story.id.desc()).offset(offset).limit(limit)
        )
    )


def get_story(session: Session, story_id: int, lock: bool = False) -> Story | None:
    return session.get(Story, story_id, with_for_update=lock)


def save_story(
    session: Session, payload: StoryWrite, story: Story | None = None
) -> Story:
    if story is None:
        story = Story(**payload.model_dump())
        session.add(story)
    else:
        exclude = (
            {"cover_key"} if "cover_key" not in payload.model_fields_set else set()
        )
        for name, value in payload.model_dump(exclude=exclude).items():
            setattr(story, name, value)
    session.commit()
    return story


def save_chapter(session: Session, story_id: int, payload: ChapterWrite) -> Chapter:
    chapter = session.scalar(
        select(Chapter).where(
            Chapter.story_id == story_id, Chapter.number == payload.number
        )
    )
    attributes = payload.model_dump()
    if chapter is None:
        chapter = Chapter(story_id=story_id, **attributes)
        session.add(chapter)
    else:
        for name, value in attributes.items():
            setattr(chapter, name, value)
    session.commit()
    return chapter


def set_publication(session: Session, story: Story, published: bool) -> None:
    if published and not session.scalar(
        select(exists().where(Chapter.story_id == story.id))
    ):
        raise EmptyStory

    if published and story.published_at is None:
        story.published_at = session.execute(select(func.now())).scalar_one()
    elif not published:
        story.published_at = None
    session.commit()
