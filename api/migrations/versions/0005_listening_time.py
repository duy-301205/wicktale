"""Record cumulative listening time per player session."""

import sqlalchemy as sa
from alembic import op

revision = "0005"
down_revision = "0004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "listening_sessions",
        sa.Column(
            "user_id",
            sa.Uuid(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("session_id", sa.Uuid(), primary_key=True),
        sa.Column("elapsed_ms", sa.BigInteger(), nullable=False),
        sa.CheckConstraint("elapsed_ms > 0", name="listening_elapsed_positive"),
    )


def downgrade() -> None:
    op.drop_table("listening_sessions")
