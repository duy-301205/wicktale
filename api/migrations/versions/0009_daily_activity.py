"""Track reading sessions and daily reading and listening totals."""

import sqlalchemy as sa
from alembic import op

revision = "0009"
down_revision = "0008"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "reading_sessions",
        sa.Column(
            "user_id",
            sa.Uuid(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("session_id", sa.Uuid(), primary_key=True),
        sa.Column("elapsed_ms", sa.BigInteger(), nullable=False),
        sa.CheckConstraint("elapsed_ms > 0", name="reading_elapsed_positive"),
    )
    op.create_table(
        "daily_activity",
        sa.Column(
            "user_id",
            sa.Uuid(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("activity_date", sa.Date(), primary_key=True),
        sa.Column("reading_ms", sa.BigInteger(), nullable=False),
        sa.Column("listening_ms", sa.BigInteger(), nullable=False),
        sa.CheckConstraint(
            "reading_ms >= 0 AND listening_ms >= 0 AND reading_ms + listening_ms > 0",
            name="daily_activity_positive",
        ),
    )


def downgrade() -> None:
    op.drop_table("daily_activity")
    op.drop_table("reading_sessions")
