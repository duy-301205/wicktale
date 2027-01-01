"""Add book_reviews table for book review articles and audio."""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "0010"
down_revision = "0009"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "book_reviews",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("slug", sa.String(length=160), nullable=False, unique=True),
        sa.Column("book_title", sa.String(length=255), nullable=False),
        sa.Column("book_author", sa.String(length=255), nullable=False),
        sa.Column("review_title", sa.String(length=255), nullable=False),
        sa.Column("summary", sa.Text(), nullable=False),
        sa.Column("who_is_it_for", sa.Text(), nullable=False),
        sa.Column(
            "duration_seconds",
            sa.Float(),
            nullable=False,
            server_default=sa.text("0"),
        ),
        sa.Column("voice", sa.String(length=120), nullable=True),
        sa.Column(
            "is_synthetic_voice",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("false"),
        ),
        sa.Column(
            "segments",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'[]'"),
        ),
        sa.Column("audio_key", sa.Text(), nullable=True),
        sa.Column("sync_key", sa.Text(), nullable=True),
        sa.Column("cover_key", sa.Text(), nullable=True),
        sa.Column("affiliate_url", sa.Text(), nullable=True),
        sa.Column("affiliate_label", sa.String(length=120), nullable=True),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("hidden_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("updated_by", sa.String(length=100), nullable=True),
        sa.CheckConstraint("duration_seconds >= 0", name="book_review_duration"),
    )
    op.create_index(
        "ix_book_reviews_published_at",
        "book_reviews",
        ["published_at"],
    )


def downgrade() -> None:
    op.drop_index("ix_book_reviews_published_at", table_name="book_reviews")
    op.drop_table("book_reviews")
