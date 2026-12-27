"""Record deduplicated daily story views."""

import sqlalchemy as sa
from alembic import op

revision = "0008"
down_revision = "0007"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "story_views",
        sa.Column(
            "story_id",
            sa.Integer(),
            sa.ForeignKey("stories.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("visitor_id", sa.Uuid(), primary_key=True),
        sa.Column("viewed_on", sa.Date(), primary_key=True),
    )


def downgrade() -> None:
    op.drop_table("story_views")
