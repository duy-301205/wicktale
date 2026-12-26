import logging
from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, Response
from pydantic import BaseModel, ConfigDict

from app.dependencies import Admin, Database
from app.models import Comment
from app.routers.comments import CommentView
from app.schemas import Page
from app.services import comments

router = APIRouter(prefix="/v1/admin/comments", tags=["admin"])
logger = logging.getLogger("uvicorn.error")


class ModerationComment(CommentView):
    story_title: str
    story_slug: str
    hidden_at: datetime | None


class Visibility(BaseModel):
    model_config = ConfigDict(extra="forbid")

    hidden: bool


def require_comment(comment_id: int, session: Database) -> Comment:
    comment = comments.get_for_moderation(session, comment_id)
    if comment is None:
        raise HTTPException(404, "Không tìm thấy bình luận.")
    return comment


@router.get("")
def list_comments(
    _admin: Admin,
    session: Database,
    hidden: bool | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> Page[ModerationComment]:
    rows = comments.moderation_comments(session, limit + 1, offset, hidden)
    return Page(
        items=[
            ModerationComment(
                **CommentView.from_comment(comment, name).model_dump(),
                story_title=story.title,
                story_slug=story.slug,
                hidden_at=comment.hidden_at,
            )
            for comment, name, story in rows[:limit]
        ],
        limit=limit,
        offset=offset,
        has_more=len(rows) > limit,
    )


@router.patch("/{comment_id}/visibility", status_code=204)
def change_visibility(
    comment_id: int, payload: Visibility, admin: Admin, session: Database
) -> Response:
    comment = require_comment(comment_id, session)
    comments.set_visibility(session, comment, payload.hidden)
    logger.info(
        "actor_id=%s action=set_comment_visibility comment_id=%s hidden=%s",
        admin.id,
        comment_id,
        payload.hidden,
    )
    return Response(status_code=204)


@router.delete("/{comment_id}", status_code=204)
def delete(comment_id: int, admin: Admin, session: Database) -> Response:
    comment = require_comment(comment_id, session)
    comments.delete_comment(session, comment)
    logger.info(
        "actor_id=%s action=moderate_delete_comment comment_id=%s", admin.id, comment_id
    )
    return Response(status_code=204)
