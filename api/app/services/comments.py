from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Comment, User


def list_comments(
    session: Session, story_id: int, limit: int, offset: int
) -> list[tuple[Comment, str]]:
    statement = (
        select(Comment, User.name)
        .join(User, Comment.author_id == User.id)
        .where(Comment.story_id == story_id)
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
        select(Comment).where(Comment.id == comment_id, Comment.story_id == story_id)
    )


def edit_comment(session: Session, comment: Comment, content: str) -> None:
    comment.content = content
    session.commit()


def delete_comment(session: Session, comment: Comment) -> None:
    session.delete(comment)
    session.commit()
