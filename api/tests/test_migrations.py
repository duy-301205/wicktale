from io import StringIO
from pathlib import Path

from alembic import command
from alembic.config import Config


def test_initial_migration_compiles_for_postgresql() -> None:
    output = StringIO()
    config = Config(
        Path(__file__).resolve().parents[1] / "alembic.ini", output_buffer=output
    )

    command.upgrade(config, "head", sql=True)

    sql = output.getvalue()
    assert "CREATE TABLE chapters" in sql
    assert "CREATE TABLE book_reviews" in sql
    assert "FOREIGN KEY(story_id, chapter_number)" in sql
