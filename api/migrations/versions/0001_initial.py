"""Create users, catalog, and reading records."""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects.postgresql import JSONB

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("identity_subject", sa.String(255), nullable=False, unique=True),
        sa.Column("email", sa.String(320), nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("bio", sa.Text),
        sa.Column("role", sa.String(10), server_default="member", nullable=False),
        sa.CheckConstraint("role IN ('member', 'admin')", name="user_role"),
    )
    op.create_table(
        "stories",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("slug", sa.String(160), nullable=False, unique=True),
        sa.Column("title", sa.String(255), nullable=False),
        sa.Column("author", sa.String(255), nullable=False),
        sa.Column("genre_id", sa.String(60), nullable=False),
        sa.Column("mood", sa.String(20), nullable=False),
        sa.Column("summary", sa.Text, nullable=False),
        sa.Column("rights_type", sa.String(20), nullable=False),
        sa.Column("source_note", sa.Text, nullable=False),
        sa.Column("translator", sa.String(255)),
        sa.Column("cover_key", sa.Text),
        sa.Column("cover_note", sa.Text),
        sa.Column("published_at", sa.DateTime(timezone=True)),
        sa.CheckConstraint(
            "mood IN ('folk', 'noir', 'horror', 'classic', 'drama')", name="story_mood"
        ),
        sa.CheckConstraint(
            "rights_type IN ('public_domain', 'original', 'licensed')",
            name="story_rights",
        ),
    )
    op.create_index("ix_stories_genre_id", "stories", ["genre_id"])
    op.create_index("ix_stories_published_at", "stories", ["published_at"])
    op.create_table(
        "chapters",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column(
            "story_id",
            sa.Integer,
            sa.ForeignKey("stories.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("slug", sa.String(160), nullable=False),
        sa.Column("number", sa.Integer, nullable=False),
        sa.Column("title", sa.String(255), nullable=False),
        sa.Column(
            "duration_seconds", sa.Float, server_default=sa.text("0"), nullable=False
        ),
        sa.Column("voice", sa.String(120)),
        sa.Column(
            "is_synthetic_voice", sa.Boolean, server_default=sa.false(), nullable=False
        ),
        sa.Column("segments", JSONB, server_default=sa.text("'[]'"), nullable=False),
        sa.Column("audio_key", sa.Text),
        sa.Column("sync_key", sa.Text),
        sa.UniqueConstraint("story_id", "slug"),
        sa.UniqueConstraint("story_id", "number"),
        sa.CheckConstraint(
            "number > 0 AND duration_seconds >= 0", name="chapter_values"
        ),
    )
    op.create_table(
        "progress",
        sa.Column(
            "user_id",
            sa.Integer,
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("story_id", sa.Integer, primary_key=True),
        sa.Column("chapter_number", sa.Integer, nullable=False),
        sa.Column("segment_id", sa.String(120)),
        sa.Column("position_seconds", sa.Float, nullable=False),
        sa.Column("completed", sa.Boolean, server_default=sa.false(), nullable=False),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["story_id", "chapter_number"],
            ["chapters.story_id", "chapters.number"],
            ondelete="CASCADE",
        ),
        sa.CheckConstraint("position_seconds >= 0", name="progress_position"),
    )
    op.create_table(
        "bookmarks",
        sa.Column(
            "user_id",
            sa.Integer,
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "story_id",
            sa.Integer,
            sa.ForeignKey("stories.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
    )
    op.create_table(
        "comments",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column(
            "story_id",
            sa.Integer,
            sa.ForeignKey("stories.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "author_id",
            sa.Integer,
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("content", sa.String(2000), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.func.now(),
            nullable=False,
        ),
    )
    op.create_index("ix_comments_story_id", "comments", ["story_id"])


def downgrade() -> None:
    op.drop_table("comments")
    op.drop_table("bookmarks")
    op.drop_table("progress")
    op.drop_table("chapters")
    op.drop_table("stories")
    op.drop_table("users")
