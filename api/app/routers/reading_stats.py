from datetime import date
from uuid import UUID

from fastapi import APIRouter, Response
from pydantic import BaseModel, ConfigDict, Field

from app.dependencies import Database, Member
from app.models import ListeningSession, ReadingSession
from app.services import reading_stats

router = APIRouter(prefix="/v1/me", tags=["account"])


class ReadingStats(BaseModel):
    reading_count: int
    completed_count: int
    listening_seconds: int


class ActivitySnapshot(BaseModel):
    model_config = ConfigDict(extra="forbid")
    elapsed_ms: int = Field(strict=True, gt=0, le=604800000)


class DailyGoal(BaseModel):
    target_seconds: int
    progress_seconds: int
    completed: bool


class TodayActivity(BaseModel):
    date: date
    reading_seconds: int
    listening_seconds: int
    streak_days: int
    daily_goal: DailyGoal


@router.get("/reading-stats")
def stats(user: Member, session: Database) -> ReadingStats:
    reading, completed, elapsed_ms = reading_stats.read_stats(session, user.id)
    return ReadingStats(
        reading_count=reading,
        completed_count=completed,
        listening_seconds=elapsed_ms // 1000,
    )


@router.get("/activity/today")
def today_activity(user: Member, session: Database) -> TodayActivity:
    today = reading_stats.activity_date()
    reading_ms, listening_ms, streak = reading_stats.read_daily_activity(
        session, user.id, today
    )
    progress_seconds = (reading_ms + listening_ms) // 1000
    target_seconds = reading_stats.DAILY_GOAL_SECONDS
    return TodayActivity(
        date=today,
        reading_seconds=reading_ms // 1000,
        listening_seconds=listening_ms // 1000,
        streak_days=streak,
        daily_goal=DailyGoal(
            target_seconds=target_seconds,
            progress_seconds=progress_seconds,
            completed=progress_seconds >= target_seconds,
        ),
    )


@router.put("/reading-sessions/{session_id}", status_code=204)
def save_reading(
    session_id: UUID, payload: ActivitySnapshot, user: Member, session: Database
) -> Response:
    reading_stats.record_activity(
        session, user.id, session_id, payload.elapsed_ms, ReadingSession
    )
    return Response(status_code=204)


@router.put("/listening-sessions/{session_id}", status_code=204)
def save_listening(
    session_id: UUID, payload: ActivitySnapshot, user: Member, session: Database
) -> Response:
    reading_stats.record_activity(
        session, user.id, session_id, payload.elapsed_ms, ListeningSession
    )
    return Response(status_code=204)
