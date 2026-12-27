from datetime import UTC, datetime
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Comment, Story, User


def public_counts(session: Session, story_ids: list[int]) -> dict[int, int]:
    return dict(
        session.execute(
            select(Comment.story_id, func.count())
            .where(Comment.story_id.in_(story_ids), Comment.hidden_at.is_(None))
            .group_by(Comment.story_id)
        )
        .tuples()
        .all()
    )


def list_comments(
    session: Session, story_id: int, limit: int, offset: int
) -> list[tuple[Comment, str]]:
    statement = (
        select(Comment, User.name)
        .join(User, Comment.author_id == User.id)
        .where(Comment.story_id == story_id, Comment.hidden_at.is_(None))
        .order_by(Comment.created_at.desc(), Comment.id.desc())
        .offset(offset)
        .limit(limit)
    )
    return [
        (comment, author_name) for comment, author_name in session.execute(statement)
    ]


def add_comment(
    session: Session, story_id: int, author_id: UUID, content: str
) -> Comment:
    comment = Comment(story_id=story_id, author_id=author_id, content=content)
    session.add(comment)
    session.commit()
    return comment


def get_comment(session: Session, story_id: int, comment_id: int) -> Comment | None:
    return session.scalar(
        select(Comment)
        .where(
            Comment.id == comment_id,
            Comment.story_id == story_id,
            Comment.hidden_at.is_(None),
        )
        .with_for_update()
    )


def moderation_comments(
    session: Session, limit: int, offset: int, hidden: bool | None
) -> list[tuple[Comment, str, Story]]:
    query = (
        select(Comment, User.name, Story)
        .join(User, Comment.author_id == User.id)
        .join(Story, Comment.story_id == Story.id)
    )
    if hidden is not None:
        query = query.where(
            Comment.hidden_at.is_not(None) if hidden else Comment.hidden_at.is_(None)
        )
    query = (
        query.order_by(Comment.created_at.desc(), Comment.id.desc())
        .limit(limit)
        .offset(offset)
    )
    return [(comment, name, story) for comment, name, story in session.execute(query)]


def get_for_moderation(session: Session, comment_id: int) -> Comment | None:
    return session.get(Comment, comment_id, with_for_update=True)


def set_visibility(session: Session, comment: Comment, hidden: bool) -> None:
    comment.hidden_at = (comment.hidden_at or datetime.now(UTC)) if hidden else None
    session.commit()


def edit_comment(session: Session, comment: Comment, content: str) -> None:
    comment.content = content
    session.commit()


def delete_comment(session: Session, comment: Comment) -> None:
    session.delete(comment)
    session.commit()
