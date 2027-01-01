import logging
import os
from collections.abc import Awaitable, Callable
from time import perf_counter
from uuid import uuid4

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.database import get_engine
from app.routers.account import router as account_router
from app.routers.admin import router as admin_router
from app.routers.admin_reviews import router as admin_reviews_router
from app.routers.admin_tools import router as admin_tools_router
from app.routers.catalog import router as catalog_router
from app.routers.comments import router as comments_router
from app.routers.library import router as library_router
from app.routers.media import router as media_router
from app.routers.moderation import router as moderation_router
from app.routers.reading_stats import router as reading_stats_router
from app.routers.reviews import router as reviews_router

logger = logging.getLogger("uvicorn.error")
app = FastAPI(title="Wicktale API", version="0.1.0")
app.include_router(catalog_router)
app.include_router(reviews_router)
app.include_router(account_router)
app.include_router(media_router)
app.include_router(library_router)
app.include_router(admin_router)
app.include_router(admin_reviews_router)
app.include_router(admin_tools_router)
app.include_router(comments_router)
app.include_router(moderation_router)
app.include_router(reading_stats_router)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
        if origin.strip()
    ],
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
    expose_headers=["X-Request-ID"],
)


class Health(BaseModel):
    status: str


@app.middleware("http")
async def request_log(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    request_id = uuid4().hex
    started = perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        logger.error("request_id=%s method=%s status=500", request_id, request.method)
        raise
    response.headers["X-Request-ID"] = request_id
    logger.info(
        "request_id=%s method=%s status=%s duration_ms=%.1f",
        request_id,
        request.method,
        response.status_code,
        (perf_counter() - started) * 1000,
    )
    return response


@app.get("/health", tags=["system"])
def health() -> Health:
    return Health(status="ok")


@app.get("/ready", tags=["system"])
def ready() -> Health:
    try:
        with get_engine().connect() as connection:
            connection.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        logger.warning("database readiness failed error=%s", type(exc).__name__)
        raise HTTPException(503, "Cơ sở dữ liệu chưa sẵn sàng.") from exc
    return Health(status="ok")
