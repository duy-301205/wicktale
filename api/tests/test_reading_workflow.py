import os
from collections.abc import Iterator
from datetime import UTC, date, datetime, timedelta
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import update
from sqlalchemy.orm import Session

from app.database import get_engine, get_session
from app.dependencies import authenticated_user
from app.main import app
from app.models import Bookmark, Chapter, ListeningSession, Progress, Story, User
from app.services import auth, reading_stats, storage
from app.services.storage import r2_signer

pytestmark = pytest.mark.skipif(
    os.getenv("WICKTALE_TEST_POSTGRES") != "1", reason="Requires migrated PostgreSQL"
)


@pytest.fixture
def session() -> Iterator[Session]:
    with get_engine().connect() as connection:
        transaction = connection.begin()
        try:
            with Session(
                bind=connection, join_transaction_mode="create_savepoint"
            ) as database:
                app.dependency_overrides[get_session] = lambda: database
                yield database
        finally:
            app.dependency_overrides.pop(get_session, None)
            app.dependency_overrides.pop(authenticated_user, None)
            transaction.rollback()


def test_today_activity(session: Session, monkeypatch: pytest.MonkeyPatch) -> None:
    user = User(id=uuid4(), email="activity@example.com", name="Reader")
    session.add(user)
    session.flush()
    app.dependency_overrides[authenticated_user] = lambda: user
    listening_id = uuid4()
    session.add(
        ListeningSession(user_id=user.id, session_id=listening_id, elapsed_ms=12000)
    )
    session.flush()

    today = date(2026, 12, 29)
    day = today - timedelta(days=1)
    monkeypatch.setattr(reading_stats, "activity_date", lambda: day)
    reading_path = f"/v1/me/reading-sessions/{uuid4()}"
    listening_path = f"/v1/me/listening-sessions/{listening_id}"
    with TestClient(app) as client:
        assert client.get("/v1/me/activity/today").json()["listening_seconds"] == 0
        assert client.put(reading_path, json={"elapsed_ms": 10000}).status_code == 204
        day = today
        before = client.get("/v1/me/activity/today").json()
        assert (before["reading_seconds"], before["streak_days"]) == (0, 1)

        for elapsed in (610000, 610000, 10000):
            assert (
                client.put(reading_path, json={"elapsed_ms": elapsed}).status_code
                == 204
            )
        assert (
            client.put(listening_path, json={"elapsed_ms": 612000}).status_code == 204
        )
        assert client.get("/v1/me/activity/today").json() == {
            "date": today.isoformat(),
            "reading_seconds": 600,
            "listening_seconds": 600,
            "streak_days": 2,
            "daily_goal": {
                "target_seconds": 1200,
                "progress_seconds": 1200,
                "completed": True,
            },
        }
        assert client.get("/v1/me/reading-stats").json()["listening_seconds"] == 612
        day = today + timedelta(days=2)
        assert client.get("/v1/me/activity/today").json()["streak_days"] == 0


def test_reading_queue_uses_latest_progress(session: Session) -> None:
    reader = User(id=uuid4(), email="queue@example.com", name="Reader")
    now = datetime.now(UTC) - timedelta(hours=1)
    older, recent, completed = [
        Story(
            slug=f"queue-{uuid4().hex}",
            title=title,
            author="Fixture",
            genre_id="doi-thuong",
            mood="folk",
            summary="Fixture",
            rights_type="original",
            source_note="Fixture",
            published_at=now,
        )
        for title in ("Older", "Recent", "Completed")
    ]
    session.add_all([reader, older, recent, completed])
    session.flush()
    session.add_all(
        [
            Chapter(story_id=story.id, slug="chuong-1", title="Chương 1", number=1)
            for story in (older, recent, completed)
        ]
    )
    session.flush()
    session.add_all(
        [
            Progress(
                user_id=reader.id,
                story_id=story.id,
                chapter_number=1,
                position_seconds=0,
                updated_at=now + timedelta(minutes=index),
                completed=story is completed,
            )
            for index, story in enumerate((older, recent, completed))
        ]
    )
    session.add(
        Bookmark(
            user_id=reader.id, story_id=older.id, created_at=now + timedelta(minutes=5)
        )
    )
    session.commit()
    app.dependency_overrides[authenticated_user] = lambda: reader
    client = TestClient(app)
    response = client.get("/v1/me/library?status=reading&limit=1&include_counts=true")
    assert response.status_code == 200
    assert [row["story"]["id"] for row in response.json()["items"]] == [recent.id]
    assert response.json()["has_more"] is True
    assert response.json()["counts"] == {
        "all": 3,
        "reading": 2,
        "saved": 1,
        "completed": 1,
    }
    second = client.get("/v1/me/library?status=reading&limit=1&offset=1").json()
    assert [row["story"]["id"] for row in second["items"]] == [older.id]
    assert second["has_more"] is False


def test_admin_tools(session: Session, monkeypatch: pytest.MonkeyPatch) -> None:
    admin = User(
        id=uuid4(), email="tools-admin@example.com", name="Admin", role="admin"
    )
    member = User(id=uuid4(), email="tools-member@example.com", name="Reader")
    session.execute(update(User).where(User.role == "admin").values(role="member"))
    session.add_all([admin, member])
    session.commit()
    client = TestClient(app)
    app.dependency_overrides[authenticated_user] = lambda: member
    assert client.get("/v1/admin/overview").status_code == 403
    assert client.get("/v1/admin/users").status_code == 403
    assert client.get("/v1/admin/mood-audio").status_code == 403

    app.dependency_overrides[authenticated_user] = lambda: admin
    overview = client.get("/v1/admin/overview")
    assert overview.status_code == 200
    assert overview.json()["chapters"] >= overview.json()["missing_audio"]
    users = client.get("/v1/admin/users", params={"q": member.email, "limit": 1})
    assert [user["id"] for user in users.json()["items"]] == [str(member.id)]
    response = client.patch(
        f"/v1/admin/users/{admin.id}", json={"role": "member", "is_locked": False}
    )
    assert response.status_code == 409
    response = client.patch(
        f"/v1/admin/users/{member.id}", json={"role": "admin", "is_locked": True}
    )
    assert response.status_code == 200
    assert response.json()["is_locked"] is True

    payload = {
        "sha256": "a" * 64,
        "title": "Gió",
        "source": "Tự thu",
        "license_note": "CC0",
    }
    path = "/v1/admin/mood-audio/folk"

    def missing(_key: str) -> None:
        raise storage.ObjectMissing

    monkeypatch.setattr(storage, "check_mood_audio", missing)
    assert client.put(path, json=payload).status_code == 422
    monkeypatch.setattr(storage, "check_mood_audio", lambda _key: None)
    response = client.put(path, json=payload)
    assert response.status_code == 200
    assert response.json()["license_note"] == "CC0"
    assert any(
        row["title"] == "Gió" for row in client.get("/v1/admin/mood-audio").json()
    )

    app.dependency_overrides.pop(authenticated_user)
    monkeypatch.setenv("SUPABASE_URL", "https://example.com")
    identity = auth.Identity(sub=member.id, email=member.email, role="authenticated")
    monkeypatch.setattr("app.dependencies.verify_token", lambda *_: identity)
    assert (
        client.get("/v1/me", headers={"Authorization": "Bearer test-token"}).status_code
        == 403
    )


def test_reading_workflow(session: Session, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv(
        "R2_ENDPOINT_URL", f"https://{'0' * 32}.r2.cloudflarestorage.com"
    )
    monkeypatch.setenv("R2_BUCKET", "test-media")
    monkeypatch.setenv("R2_ACCESS_KEY_ID", "example-reader")
    monkeypatch.setenv("R2_SECRET_ACCESS_KEY", "example-reader-secret")
    monkeypatch.setenv("R2_WRITE_ACCESS_KEY_ID", "example-writer")
    monkeypatch.setenv("R2_WRITE_SECRET_ACCESS_KEY", "example-writer-secret")
    monkeypatch.setenv("R2_COVER_BUCKET", "test-covers")
    monkeypatch.setenv("R2_COVER_WRITE_ACCESS_KEY_ID", "example-cover-writer")
    monkeypatch.setenv("R2_COVER_WRITE_SECRET_ACCESS_KEY", "example-cover-secret")
    r2_signer.cache_clear()

    admin = User(id=uuid4(), email="admin@example.com", name="Quản trị", role="admin")
    reader = User(id=uuid4(), email="reader@example.com", name="Bạn đọc")
    other = User(id=uuid4(), email="other@example.com", name="Bạn đọc khác")
    session.add_all([admin, reader, other])
    session.commit()
    client = TestClient(app)
    slug = f"test-{uuid4().hex}"
    story_path = f"/v1/stories/{slug}"
    progress = {
        "chapter_slug": "chapter-1",
        "segment_id": "p001",
        "position_seconds": 3,
    }

    try:
        app.dependency_overrides[authenticated_user] = lambda: admin
        created = client.post(
            "/v1/admin/stories",
            json={
                "slug": slug,
                "title": "Đèn dưới hiên",
                "author": "Tác giả thử nghiệm",
                "genre_id": "doi-thuong",
                "format": "short_story",
                "origin": "vietnamese",
                "country": "Việt Nam",
                "publication_year": 1938,
                "literary_period": "1930–1945",
                "mood": "folk",
                "summary": "Đoạn văn tự viết dùng để kiểm tra API.",
                "rights_type": "original",
                "source_note": "Dữ liệu kiểm thử.",
            },
        )
        assert created.status_code == 201
        draft_page = client.get(
            "/v1/admin/stories",
            params={"status": "draft", "q": "Đèn dưới hiên", "limit": 1},
        )
        assert draft_page.status_code == 200
        assert draft_page.json()["items"][0]["id"] == created.json()["id"]
        assert draft_page.json()["counts"]["draft"] >= 1
        story_admin = f"/v1/admin/stories/{created.json()['id']}"
        assert client.get(story_path).status_code == 404
        viewer = {"visitor_id": str(uuid4())}
        assert client.post(f"{story_path}/views", json=viewer).status_code == 404
        cover_path = f"{story_admin}/cover/upload"
        cover = client.post(cover_path, json={"sha256": "b" * 64})
        assert cover.status_code == 200
        assert cover.headers["cache-control"] == "private, no-store"
        assert cover.json()["content_type"] == "image/webp"
        assert "/test-covers/" in cover.json()["url"]
        assert "X-Amz-Signature=" in cover.json()["url"]
        original_story = created.json()
        story_payload = {
            field: value
            for field, value in original_story.items()
            if field
            not in {
                "id",
                "published_at",
                "hidden_at",
                "updated_at",
                "updated_by",
                "has_audio",
                "format",
                "origin",
                "country",
                "publication_year",
                "literary_period",
            }
        }
        cover_key = cover.json()["key"]
        assert (
            client.put(
                story_admin, json={**story_payload, "cover_key": cover_key}
            ).status_code
            == 200
        )
        assert (
            client.put(
                f"{story_admin}/publication", json={"published": True}
            ).status_code
            == 422
        )

        upload = client.post(
            f"{story_admin}/chapters/1/upload",
            json={"kind": "audio", "sha256": "a" * 64},
        )
        assert upload.status_code == 200
        assert upload.json()["content_type"] == "audio/mpeg"
        assert "X-Amz-Signature=" in upload.json()["url"]

        edition = client.put(
            f"{story_admin}/edition",
            json={
                "story": {**story_payload, "cover_key": cover_key},
                "chapter": {
                    "number": 1,
                    "slug": "chapter-1",
                    "title": "Đêm đầu",
                    "duration_seconds": 10,
                    "segments": [
                        {
                            "id": "p001",
                            "text": "Đèn vẫn sáng.",
                            "startTime": 0,
                            "endTime": 10,
                        }
                    ],
                    "audio_key": upload.json()["key"],
                },
            },
        )
        assert edition.status_code == 200
        assert not client.get(
            "/v1/admin/stories",
            params={"status": "draft", "q": original_story["title"]},
        ).json()["items"]
        assert any(
            row["slug"] == slug
            for row in client.get(
                "/v1/stories", params={"q": original_story["title"]}
            ).json()["items"]
        )
        assert not client.get("/v1/stories", params={"q": "%"}).json()["items"]
        assert edition.json()["format"] == "short_story"
        assert edition.json()["country"] == "Việt Nam"
        assert edition.json()["publication_year"] == 1938
        assert edition.json()["literary_period"] == "1930–1945"
        matches = client.get(
            "/v1/stories",
            params={
                "genre_id": "doi-thuong",
                "format": "short_story",
                "origin": "vietnamese",
            },
        )
        assert any(row["slug"] == slug for row in matches.json()["items"])
        other_format = client.get("/v1/stories", params={"format": "novel"})
        assert all(row["slug"] != slug for row in other_format.json()["items"])
        assert (
            client.get("/v1/stories", params={"origin": "unknown"}).status_code == 422
        )
        assert (
            edition.json()["published_at"]
            and edition.json()["updated_by"] == admin.name
        )
        assert client.get(f"{story_admin}/chapters/1/media").status_code == 200
        assert client.get("/v1/admin/stories").json()["items"][0]["has_audio"] is True

        media_path = f"{story_path}/chapters/chapter-1/media"
        app.dependency_overrides.pop(authenticated_user)
        assert client.get(media_path).status_code == 401
        assert client.get(story_path).json()["cover_key"] == cover_key
        for _ in range(2):
            view = client.post(f"{story_path}/views", json=viewer)
            assert view.status_code == 200
            assert view.json()["views_count"] == 1
        assert (
            client.post(
                f"{story_path}/views", json={"visitor_id": str(uuid4())}
            ).json()["views_count"]
            == 2
        )
        app.dependency_overrides[authenticated_user] = lambda: reader
        assert client.post(cover_path, json={"sha256": "b" * 64}).status_code == 403
        media = client.get(media_path)
        assert media.status_code == 200
        assert media.headers["cache-control"] == "private, no-store"
        assert "X-Amz-Signature=" in media.json()["audio_url"]
        assert client.get("/v1/admin/stories").status_code == 403

        progress_path = f"/v1/me/progress/{slug}"
        library_path = f"/v1/me/library/{slug}"
        assert client.get(library_path).json() == {"saved": False}
        assert client.put(library_path).status_code == 204
        assert client.put(library_path).status_code == 204
        assert client.get(library_path).json() == {"saved": True}
        assert client.get("/v1/me/library").json()["items"][0]["chapter"] is None
        assert client.put(progress_path, json=progress).status_code == 200
        assert (
            client.put(
                progress_path, json={**progress, "position_seconds": 11}
            ).status_code
            == 422
        )
        saved = client.get("/v1/me/library", params={"status": "saved"}).json()["items"]
        assert len(saved) == 1 and saved[0]["progress"]["segment_id"] == "p001"
        assert saved[0]["chapter"]["slug"] == "chapter-1"
        assert "segments" not in saved[0]["chapter"]
        assert client.delete(library_path).status_code == 204
        assert client.get(library_path).json() == {"saved": False}
        assert (
            client.get("/v1/me/library", params={"status": "saved"}).json()["items"]
            == []
        )
        assert client.get(progress_path).json()["position_seconds"] == 3
        stats_path = "/v1/me/reading-stats"
        listening_id = uuid4()
        listening_path = f"/v1/me/listening-sessions/{listening_id}"
        assert client.get(stats_path).json() == {
            "reading_count": 1,
            "completed_count": 0,
            "listening_seconds": 0,
        }
        for elapsed in (1000, 4500, 4500, 3000):
            assert (
                client.put(listening_path, json={"elapsed_ms": elapsed}).status_code
                == 204
            )
        assert client.put(listening_path, json={"elapsed_ms": -1}).status_code == 422
        assert (
            client.put(progress_path, json={**progress, "completed": True}).status_code
            == 200
        )
        assert client.get(stats_path).json() == {
            "reading_count": 0,
            "completed_count": 1,
            "listening_seconds": 4,
        }

        comment_list = f"{story_path}/comments"
        comment = client.post(
            comment_list, json={"content": "Một bình luận thử nghiệm."}
        )
        assert comment.status_code == 201
        assert (
            client.get(comment_list, params={"limit": 1, "offset": 10}).json()["total"]
            == 1
        )
        public_story = client.get(story_path).json()
        assert public_story["comments_count"] == 1
        assert public_story["views_count"] == 2
        assert public_story["chapter_count"] == 1
        assert (
            client.get(f"{story_path}/chapters").json()["items"][0]["has_audio"] is True
        )
        listed_story = next(
            row
            for row in client.get("/v1/stories?limit=100").json()["items"]
            if row["slug"] == slug
        )
        assert listed_story["comments_count"] == 1 and listed_story["views_count"] == 2
        assert listed_story["chapter_count"] == 1
        comment_id = comment.json()["id"]
        comment_path = f"{comment_list}/{comment_id}"
        moderation = f"/v1/admin/comments/{comment_id}"
        assert comment.json()["author_id"] == str(reader.id)
        assert (
            client.patch(comment_path, json={"content": "Đã sửa."}).status_code == 200
        )

        app.dependency_overrides[authenticated_user] = lambda: other
        assert client.get(stats_path).json() == {
            "reading_count": 0,
            "completed_count": 0,
            "listening_seconds": 0,
        }
        assert client.get(progress_path).status_code == 404
        assert client.get("/v1/me/library").json()["items"] == []
        assert (
            client.patch(comment_path, json={"content": "Sửa hộ."}).status_code == 403
        )
        assert client.delete(comment_path).status_code == 403
        assert client.get("/v1/admin/comments").status_code == 403
        assert (
            client.patch(f"{moderation}/visibility", json={"hidden": True}).status_code
            == 403
        )

        app.dependency_overrides[authenticated_user] = lambda: admin
        assert (
            client.patch(f"{moderation}/visibility", json={"hidden": True}).status_code
            == 204
        )
        assert client.get(comment_list).json()["items"] == []
        assert client.get(story_path).json()["comments_count"] == 0
        hidden = client.get("/v1/admin/comments?hidden=true").json()["items"]
        assert any(
            item["id"] == comment_id and item["story_slug"] == slug for item in hidden
        )
        app.dependency_overrides[authenticated_user] = lambda: reader
        assert (
            client.patch(comment_path, json={"content": "Sửa khi bị ẩn."}).status_code
            == 404
        )
        app.dependency_overrides[authenticated_user] = lambda: admin
        assert (
            client.patch(f"{moderation}/visibility", json={"hidden": False}).status_code
            == 204
        )
        assert client.get(comment_list).json()["items"][0]["id"] == comment_id
        assert (
            client.put(
                f"{story_admin}/publication", json={"published": False}
            ).status_code
            == 200
        )
        assert client.get(media_path).status_code == 404
        assert client.delete(moderation).status_code == 204
        assert client.delete(moderation).status_code == 404
    finally:
        r2_signer.cache_clear()
