from uuid import UUID

from fastapi import APIRouter, Response
from pydantic import BaseModel, ConfigDict, Field

from app.dependencies import Database, Member
from app.services import reading_stats

router = APIRouter(prefix="/v1/me", tags=["account"])


class ReadingStats(BaseModel):
    reading_count: int
    completed_count: int
    listening_seconds: int


class ListeningSnapshot(BaseModel):
    model_config = ConfigDict(extra="forbid")
    elapsed_ms: int = Field(strict=True, gt=0, le=604800000)


@router.get("/reading-stats")
def stats(user: Member, session: Database) -> ReadingStats:
    reading, completed, elapsed_ms = reading_stats.read_stats(session, user.id)
    return ReadingStats(
        reading_count=reading,
        completed_count=completed,
        listening_seconds=elapsed_ms // 1000,
    )


@router.put("/listening-sessions/{session_id}", status_code=204)
def save_listening(
    session_id: UUID, payload: ListeningSnapshot, user: Member, session: Database
) -> Response:
    reading_stats.record_listening(session, user.id, session_id, payload.elapsed_ms)
    return Response(status_code=204)
