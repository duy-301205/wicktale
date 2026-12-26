"""Add account controls and mood audio catalog."""

import sqlalchemy as sa
from alembic import op

revision = "0006"
down_revision = "0005"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "users",
        sa.Column("is_locked", sa.Boolean(), server_default=sa.false(), nullable=False),
    )
    op.add_column(
        "chapters",
        sa.Column(
            "audio_stale", sa.Boolean(), server_default=sa.false(), nullable=False
        ),
    )
    op.create_table(
        "mood_audio",
        sa.Column("mood", sa.String(20), primary_key=True),
        sa.Column("title", sa.String(160), nullable=False),
        sa.Column("source", sa.String(500), nullable=False),
        sa.Column("license_note", sa.String(500), nullable=False),
        sa.Column("object_key", sa.Text(), nullable=False),
    )


def downgrade() -> None:
    op.drop_table("mood_audio")
    op.drop_column("chapters", "audio_stale")
    op.drop_column("users", "is_locked")
