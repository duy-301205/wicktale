"""Track publication and editorial updates."""

import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("stories", sa.Column("hidden_at", sa.DateTime(timezone=True)))
    op.add_column("stories", sa.Column("updated_at", sa.DateTime(timezone=True)))
    op.add_column("stories", sa.Column("updated_by", sa.String(100)))


def downgrade() -> None:
    op.drop_column("stories", "updated_by")
    op.drop_column("stories", "updated_at")
    op.drop_column("stories", "hidden_at")
