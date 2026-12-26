import logging

from alembic import context

from app.database import get_engine
from app.models import Base

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s %(message)s")
if context.is_offline_mode():
    context.configure(dialect_name="postgresql", target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
else:
    with get_engine().connect() as connection:
        context.configure(connection=connection, target_metadata=Base.metadata)
        with context.begin_transaction():
            context.run_migrations()
