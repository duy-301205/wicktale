import os
from collections.abc import Iterator
from functools import lru_cache

from psycopg import Connection
from sqlalchemy import URL, Engine, create_engine, event, make_url
from sqlalchemy.orm import Session


@lru_cache
def get_engine() -> Engine:
    supabase_url = os.getenv("SUPABASE_DATABASE_URL")
    if supabase_url:
        url = make_url(supabase_url).set(drivername="postgresql+psycopg")
        if "sslmode" not in url.query:
            url = url.update_query_dict({"sslmode": "require"})
    else:
        url = URL.create(
            "postgresql+psycopg",
            username=os.getenv("POSTGRES_USER", "wicktale"),
            password=os.environ["POSTGRES_PASSWORD"],
            host=os.getenv("POSTGRES_HOST", "localhost"),
            port=int(os.getenv("POSTGRES_PORT", "5432")),
            database=os.getenv("POSTGRES_DB", "wicktale"),
        )
    engine = create_engine(
        url,
        pool_pre_ping=True,
        hide_parameters=True,
        connect_args={"connect_timeout": 3},
    )
    if supabase_url:
        event.listen(engine, "connect", set_wicktale_search_path, insert=True)
    return engine


def set_wicktale_search_path(connection: Connection[object], _: object) -> None:
    # Session mode preserves the search path across transaction boundaries.
    with connection.transaction():
        connection.execute("SET search_path TO wicktale")


def get_session() -> Iterator[Session]:
    with Session(get_engine()) as session:
        yield session
