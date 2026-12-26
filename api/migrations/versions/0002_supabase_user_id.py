"""Use the Supabase subject as the Wicktale user ID."""

from uuid import UUID

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None

USER_REFERENCES = (
    ("progress", "user_id", ("story_id",)),
    ("bookmarks", "user_id", ("story_id",)),
    ("comments", "author_id", ()),
)


def replace_references(column_type: sa.Uuid[UUID] | sa.Integer) -> None:
    for table, column, other_pk_columns in USER_REFERENCES:
        foreign_key = f"{table}_{column}_fkey"
        op.add_column(table, sa.Column("replacement_user_id", column_type))
        # Table and column names come from the fixed migration definitions above.
        op.execute(
            f"UPDATE {table} SET replacement_user_id = users.replacement_id "
            f"FROM users WHERE {table}.{column} = users.id"
        )
        op.drop_constraint(foreign_key, table, type_="foreignkey")
        if other_pk_columns:
            op.drop_constraint(f"{table}_pkey", table, type_="primary")
        op.drop_column(table, column)
        op.alter_column(
            table, "replacement_user_id", new_column_name=column, nullable=False
        )
        if other_pk_columns:
            op.create_primary_key(f"{table}_pkey", table, [column, *other_pk_columns])

    op.drop_constraint("users_pkey", "users", type_="primary")
    op.drop_column("users", "id")
    op.alter_column("users", "replacement_id", new_column_name="id", nullable=False)
    op.create_primary_key("users_pkey", "users", ["id"])

    for table, column, _ in USER_REFERENCES:
        op.create_foreign_key(
            f"{table}_{column}_fkey",
            table,
            "users",
            [column],
            ["id"],
            ondelete="CASCADE",
        )


def upgrade() -> None:
    op.add_column("users", sa.Column("replacement_id", sa.Uuid()))
    op.execute("UPDATE users SET replacement_id = CAST(identity_subject AS uuid)")
    replace_references(sa.Uuid())
    op.drop_column("users", "identity_subject")


def downgrade() -> None:
    op.add_column("users", sa.Column("identity_subject", sa.String(255)))
    op.execute("UPDATE users SET identity_subject = CAST(id AS text)")
    op.alter_column("users", "identity_subject", nullable=False)
    op.create_unique_constraint(
        "users_identity_subject_key", "users", ["identity_subject"]
    )
    op.add_column("users", sa.Column("replacement_id", sa.Integer, sa.Identity()))
    replace_references(sa.Integer())
