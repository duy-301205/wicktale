import logging
from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, HTTPException, Query, Response
from pydantic import BaseModel, ConfigDict, Field

from app.dependencies import Database, Member
from app.models import Comment
from app.schemas import Page
from app.services import catalog, comments

router = APIRouter(prefix="/v1/stories/{slug}/comments", tags=["comments"])
logger = logging.getLogger("uvicorn.error")


class CommentWrite(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    content: str = Field(min_length=1, max_length=2000)


class CommentView(BaseModel):
    id: int
    author_id: UUID
    author_name: str
    content: str
    created_at: datetime

    @classmethod
    def from_comment(cls, comment: Comment, author_name: str) -> "CommentView":
        return cls(
            id=comment.id,
            author_id=comment.author_id,
            author_name=author_name,
            content=comment.content,
            created_at=comment.created_at,
        )


class CommentPage(Page[CommentView]):
    total: int


def comment_for_story(session: Database, slug: str, comment_id: int) -> Comment:
    story = catalog.find_story(session, slug)
    comment = comments.get_comment(session, story.id, comment_id) if story else None
    if comment is None:
        raise HTTPException(404, "Không tìm thấy bình luận.")
    return comment


@router.get("")
def list_comments(
    slug: str,
    session: Database,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> CommentPage:
    story = catalog.find_story(session, slug)
    if story is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    rows = comments.list_comments(session, story.id, limit + 1, offset)
    return CommentPage(
        items=[
            CommentView.from_comment(comment, name) for comment, name in rows[:limit]
        ],
        limit=limit,
        offset=offset,
        has_more=len(rows) > limit,
        total=comments.public_counts(session, [story.id]).get(story.id, 0),
    )


@router.post("", status_code=201)
def create_comment(
    slug: str, payload: CommentWrite, user: Member, session: Database
) -> CommentView:
    story = catalog.find_story(session, slug)
    if story is None:
        raise HTTPException(404, "Không tìm thấy truyện.")
    comment = comments.add_comment(session, story.id, user.id, payload.content)
    return CommentView.from_comment(comment, user.name)


@router.patch("/{comment_id}")
def edit_comment(
    slug: str, comment_id: int, payload: CommentWrite, user: Member, session: Database
) -> CommentView:
    comment = comment_for_story(session, slug, comment_id)
    if comment.author_id != user.id:
        raise HTTPException(403, "Bạn chỉ có thể sửa bình luận của mình.")
    comments.edit_comment(session, comment, payload.content)
    return CommentView.from_comment(comment, user.name)


@router.delete("/{comment_id}", status_code=204)
def delete_comment(
    slug: str, comment_id: int, user: Member, session: Database
) -> Response:
    comment = comment_for_story(session, slug, comment_id)
    if comment.author_id != user.id and user.role != "admin":
        raise HTTPException(403, "Bạn không có quyền xóa bình luận này.")
    comments.delete_comment(session, comment)
    logger.info("actor_id=%s action=delete_comment comment_id=%s", user.id, comment_id)
    return Response(status_code=204)
