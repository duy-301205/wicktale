"""Add story classification metadata."""

import sqlalchemy as sa
from alembic import op

revision = "0007"
down_revision = "0006"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("stories", sa.Column("format", sa.String(20), nullable=True))
    op.add_column("stories", sa.Column("origin", sa.String(20), nullable=True))
    op.add_column("stories", sa.Column("country", sa.String(100), nullable=True))
    op.add_column("stories", sa.Column("publication_year", sa.Integer(), nullable=True))
    op.add_column(
        "stories", sa.Column("literary_period", sa.String(100), nullable=True)
    )


def downgrade() -> None:
    for column in (
        "literary_period",
        "publication_year",
        "country",
        "origin",
        "format",
    ):
        op.drop_column("stories", column)
