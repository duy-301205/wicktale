import logging
import os

from alembic import context

from app.database import get_engine
from app.models import Base

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s %(message)s")
if context.is_offline_mode():
    context.configure(dialect_name="postgresql", target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
else:
    engine = get_engine()
    if os.getenv("SUPABASE_DATABASE_URL"):
        with engine.begin() as connection:
            connection.exec_driver_sql("CREATE SCHEMA IF NOT EXISTS wicktale")
        # The dialect may have cached the default schema before it existed.
        engine.dialect.default_schema_name = "wicktale"
    with engine.connect() as connection:
        context.configure(connection=connection, target_metadata=Base.metadata)
        with context.begin_transaction():
            context.run_migrations()
