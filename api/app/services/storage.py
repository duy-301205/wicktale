import os
import re
from functools import lru_cache
from typing import Literal, Protocol, cast

import boto3  # type: ignore[import-untyped]
from botocore.config import Config  # type: ignore[import-untyped]
from botocore.exceptions import BotoCoreError, ClientError  # type: ignore[import-untyped]

from app.admin_schemas import MediaUpload, MediaUploadRequest
from app.schemas import ChapterMedia

MEDIA_URL_TTL = 3600
UPLOAD_URL_TTL = 900
R2_ENDPOINT = re.compile(
    r"https://[a-f0-9]{32}(?:\.(?:eu|fedramp))?\.r2\.cloudflarestorage\.com"
)


class StorageUnavailable(Exception):
    pass


class ObjectMissing(Exception):
    pass


class S3Signer(Protocol):
    def head_object(self, *, Bucket: str, Key: str) -> dict[str, object]: ...

    def generate_presigned_url(
        self, ClientMethod: str, *, Params: dict[str, str], ExpiresIn: int
    ) -> str: ...


@lru_cache(maxsize=3)
def r2_signer(
    purpose: Literal["read", "write", "cover"] = "read",
) -> tuple[S3Signer, str]:
    endpoint = os.getenv("R2_ENDPOINT_URL", "").strip().rstrip("/")
    media_bucket = os.getenv("R2_BUCKET", "").strip()
    bucket = (
        os.getenv("R2_COVER_BUCKET", "").strip() if purpose == "cover" else media_bucket
    )
    if purpose == "cover" and bucket == media_bucket:
        raise StorageUnavailable
    prefix = {"read": "R2", "write": "R2_WRITE", "cover": "R2_COVER_WRITE"}[purpose]
    access_key = os.getenv(f"{prefix}_ACCESS_KEY_ID", "").strip()
    secret_key = os.getenv(f"{prefix}_SECRET_ACCESS_KEY", "").strip()
    if not R2_ENDPOINT.fullmatch(endpoint) or not (
        bucket and access_key and secret_key
    ):
        raise StorageUnavailable

    client = boto3.client(
        "s3",
        endpoint_url=endpoint,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name="auto",
        config=Config(signature_version="s3v4", s3={"addressing_style": "path"}),
    )
    return cast(S3Signer, client), bucket


def chapter_media(audio_key: str | None, sync_key: str | None) -> ChapterMedia:
    if not (audio_key or sync_key):
        return ChapterMedia(audio_url=None, sync_url=None, expires_in=None)

    try:
        signer, bucket = r2_signer()
        urls = [
            signer.generate_presigned_url(
                "get_object",
                Params={"Bucket": bucket, "Key": key},
                ExpiresIn=MEDIA_URL_TTL,
            )
            if key
            else None
            for key in (audio_key, sync_key)
        ]
    except (BotoCoreError, ClientError) as exc:
        raise StorageUnavailable from exc

    return ChapterMedia(audio_url=urls[0], sync_url=urls[1], expires_in=MEDIA_URL_TTL)


def upload_url(
    story_id: int, chapter_number: int, payload: MediaUploadRequest
) -> MediaUpload:
    filename, content_type = (
        ("audio.mp3", "audio/mpeg")
        if payload.kind == "audio"
        else ("sync.json", "application/json")
    )
    key = f"stories/{story_id}/chapters/{chapter_number}/{payload.sha256}/{filename}"
    return sign_upload(key, content_type, "write")


def cover_upload_url(story_id: int, sha256: str) -> MediaUpload:
    return sign_upload(f"stories/{story_id}/{sha256}/cover.webp", "image/webp", "cover")


def review_upload_url(review_id: int, payload: MediaUploadRequest) -> MediaUpload:
    filename, content_type = (
        ("audio.mp3", "audio/mpeg")
        if payload.kind == "audio"
        else ("sync.json", "application/json")
    )
    key = f"reviews/{review_id}/{payload.sha256}/{filename}"
    return sign_upload(key, content_type, "write")


def review_cover_upload_url(review_id: int, sha256: str) -> MediaUpload:
    return sign_upload(f"reviews/{review_id}/{sha256}/cover.webp", "image/webp", "cover")


def mood_audio_key(mood: str, sha256: str) -> str:
    return f"ambient/{mood}/{sha256}/audio.mp3"


def check_mood_audio(key: str) -> None:
    try:
        client, bucket = r2_signer("write")
        metadata = client.head_object(Bucket=bucket, Key=key)
    except ClientError as exc:
        if exc.response.get("Error", {}).get("Code") in {
            "404",
            "NoSuchKey",
            "NotFound",
        }:
            raise ObjectMissing from exc
        raise StorageUnavailable from exc
    except BotoCoreError as exc:
        raise StorageUnavailable from exc
    size = metadata.get("ContentLength")
    if (
        metadata.get("ContentType") != "audio/mpeg"
        or not isinstance(size, int)
        or not 0 < size <= 25 * 1024 * 1024
    ):
        raise ObjectMissing


def sign_upload(
    key: str, content_type: str, purpose: Literal["write", "cover"]
) -> MediaUpload:
    try:
        signer, bucket = r2_signer(purpose)
        url = signer.generate_presigned_url(
            "put_object",
            Params={"Bucket": bucket, "Key": key, "ContentType": content_type},
            ExpiresIn=UPLOAD_URL_TTL,
        )
    except (BotoCoreError, ClientError) as exc:
        raise StorageUnavailable from exc
    return MediaUpload(
        key=key, url=url, expires_in=UPLOAD_URL_TTL, content_type=content_type
    )
