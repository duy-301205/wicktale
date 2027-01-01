import { buildCoverUrl, formatPlaybackTime, type SyncSegment } from "@/features/stories";
import type {
  BookReviewDetail,
  BookReviewMedia,
  BookReviewSummary,
} from "../types/review";

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Dữ liệu review sách không hợp lệ.");
  }
  return value as Record<string, unknown>;
}

function asString(value: unknown): string {
  if (typeof value !== "string") {
    throw new Error("Trường văn bản không hợp lệ.");
  }
  return value;
}

function asNullableString(value: unknown): string | null {
  return value === null || value === undefined ? null : asString(value);
}

function asNumber(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Trường số không hợp lệ.");
  }
  return value;
}

function asBoolean(value: unknown): boolean {
  if (typeof value !== "boolean") {
    throw new Error("Trường boolean không hợp lệ.");
  }
  return value;
}

function parseSegments(value: unknown): SyncSegment[] {
  if (!Array.isArray(value)) {
    throw new Error("Danh sách đoạn văn không hợp lệ.");
  }
  return value.map((item) => {
    const row = asRecord(item);
    return {
      id: asString(row.id),
      text: asString(row.text),
      startTime: asNumber(row.startTime),
      endTime: asNumber(row.endTime),
    };
  });
}

function parseSummary(value: unknown): BookReviewSummary {
  const row = asRecord(value);
  const durationSeconds = Math.max(0, asNumber(row.duration_seconds));
  const hasAudio = asBoolean(row.has_audio);
  const coverKey = asNullableString(row.cover_key);
  const coverBase = process.env.NEXT_PUBLIC_COVER_BASE_URL ?? "";
  return {
    id: String(row.id),
    slug: asString(row.slug),
    bookTitle: asString(row.book_title),
    bookAuthor: asString(row.book_author),
    reviewTitle: asString(row.review_title),
    summary: asString(row.summary),
    durationSeconds,
    durationLabel:
      durationSeconds > 0
        ? formatPlaybackTime(durationSeconds)
        : hasAudio
          ? "Có audio"
          : "Đang cập nhật audio",
    voice: asNullableString(row.voice),
    isSyntheticVoice: asBoolean(row.is_synthetic_voice),
    hasAudio,
    coverUrl:
      coverKey && coverBase ? (buildCoverUrl(coverBase, coverKey) ?? null) : null,
    viewsCount: typeof row.views_count === "number" ? row.views_count : 0,
    commentsCount:
      typeof row.comments_count === "number" ? row.comments_count : 0,
    publishedAt: asNullableString(row.published_at),
  };
}

function parseDetail(value: unknown): BookReviewDetail {
  const row = asRecord(value);
  return {
    ...parseSummary(row),
    whoIsItFor: asString(row.who_is_it_for),
    segments: parseSegments(row.segments),
    affiliateUrl: asNullableString(row.affiliate_url),
    affiliateLabel: asNullableString(row.affiliate_label),
  };
}

function apiUrl(path: string): URL {
  return new URL(path, process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000");
}

export async function loadReviewCatalog(
  params: URLSearchParams,
  signal: AbortSignal,
): Promise<{ items: BookReviewSummary[]; hasMore: boolean }> {
  const response = await fetch(apiUrl(`/v1/reviews?${params}`), {
    signal,
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Reviews API HTTP ${response.status}`);
  }
  const page = asRecord(await response.json());
  if (!Array.isArray(page.items) || typeof page.has_more !== "boolean") {
    throw new Error("Dữ liệu phân trang review không hợp lệ.");
  }
  return {
    items: page.items.map(parseSummary),
    hasMore: page.has_more,
  };
}

export async function loadReviewDetail(
  slug: string,
  signal: AbortSignal,
): Promise<BookReviewDetail | null> {
  const response = await fetch(
    apiUrl(`/v1/reviews/${encodeURIComponent(slug)}`),
    { signal, cache: "no-store" },
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Review detail API HTTP ${response.status}`);
  }
  return parseDetail(await response.json());
}

export async function loadReviewMedia(
  slug: string,
  signal: AbortSignal,
): Promise<BookReviewMedia> {
  const response = await fetch(
    apiUrl(`/v1/reviews/${encodeURIComponent(slug)}/media`),
    { signal, cache: "no-store" },
  );
  if (!response.ok) {
    throw new Error(`Review media API HTTP ${response.status}`);
  }
  const row = asRecord(await response.json());
  return {
    audioUrl: asNullableString(row.audio_url),
    syncUrl: asNullableString(row.sync_url),
  };
}
