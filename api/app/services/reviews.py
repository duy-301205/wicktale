from datetime import UTC, datetime

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.admin_schemas import BookReviewWrite
from app.models import BookReview


def list_published_reviews(
    session: Session,
    limit: int,
    offset: int,
    search: str = "",
    has_audio: bool | None = None,
) -> list[BookReview]:
    query = select(BookReview).where(
        BookReview.published_at.is_not(None),
        BookReview.hidden_at.is_(None),
    )
    if search:
        query = query.where(
            or_(
                BookReview.book_title.icontains(search, autoescape=True),
                BookReview.book_author.icontains(search, autoescape=True),
                BookReview.review_title.icontains(search, autoescape=True),
            )
        )
    if has_audio is True:
        query = query.where(BookReview.audio_key.is_not(None))
    elif has_audio is False:
        query = query.where(BookReview.audio_key.is_(None))
    return list(
        session.scalars(
            query.order_by(BookReview.published_at.desc(), BookReview.id.desc())
            .offset(offset)
            .limit(limit)
        )
    )


def find_published_review(session: Session, slug: str) -> BookReview | None:
    return session.scalar(
        select(BookReview).where(
            BookReview.slug == slug,
            BookReview.published_at.is_not(None),
            BookReview.hidden_at.is_(None),
        )
    )


def list_admin_reviews(
    session: Session,
    limit: int,
    offset: int,
    status: str | None = None,
    search: str = "",
) -> list[BookReview]:
    query = select(BookReview)
    if search:
        query = query.where(
            or_(
                BookReview.book_title.icontains(search, autoescape=True),
                BookReview.book_author.icontains(search, autoescape=True),
                BookReview.review_title.icontains(search, autoescape=True),
            )
        )
    if status == "published":
        query = query.where(
            BookReview.published_at.is_not(None), BookReview.hidden_at.is_(None)
        )
    elif status == "hidden":
        query = query.where(BookReview.hidden_at.is_not(None))
    elif status == "draft":
        query = query.where(
            BookReview.published_at.is_(None), BookReview.hidden_at.is_(None)
        )
    return list(
        session.scalars(query.order_by(BookReview.id.desc()).offset(offset).limit(limit))
    )


def review_status_counts(session: Session) -> dict[str, int]:
    all_count, published, draft, hidden = session.execute(
        select(
            func.count(),
            func.count().filter(
                BookReview.published_at.is_not(None), BookReview.hidden_at.is_(None)
            ),
            func.count().filter(
                BookReview.published_at.is_(None), BookReview.hidden_at.is_(None)
            ),
            func.count().filter(BookReview.hidden_at.is_not(None)),
        ).select_from(BookReview)
    ).one()
    return {"all": all_count, "published": published, "draft": draft, "hidden": hidden}


def get_review(
    session: Session, review_id: int, lock: bool = False
) -> BookReview | None:
    return session.get(BookReview, review_id, with_for_update=lock)


def save_review(
    session: Session,
    payload: BookReviewWrite,
    actor_name: str,
    review: BookReview | None = None,
) -> BookReview:
    data = payload.model_dump()
    if review is None:
        review = BookReview(**data)
        session.add(review)
    else:
        for name, value in data.items():
            setattr(review, name, value)
    review.updated_at = datetime.now(UTC)
    review.updated_by = actor_name
    session.commit()
    session.refresh(review)
    return review


def set_review_published(
    session: Session, review: BookReview, published: bool, actor_name: str
) -> BookReview:
    review.published_at = datetime.now(UTC) if published else None
    review.updated_at = datetime.now(UTC)
    review.updated_by = actor_name
    session.commit()
    session.refresh(review)
    return review


def set_review_hidden(
    session: Session, review: BookReview, hidden: bool, actor_name: str
) -> BookReview:
    review.hidden_at = datetime.now(UTC) if hidden else None
    review.updated_at = datetime.now(UTC)
    review.updated_by = actor_name
    session.commit()
    session.refresh(review)
    return review


def delete_review(session: Session, review: BookReview) -> None:
    session.delete(review)
    session.commit()
