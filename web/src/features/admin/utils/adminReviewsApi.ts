import type { AdminStoryStatus } from "../store/useAdminStore";
import { adminRequest, nullableText, numeric, object, text } from "./adminApi";
import { parseSegments } from "./adminMedia";
import type { ParsedSyncSegment } from "./storyDraftUtils";

export const ADMIN_REVIEWS_PATH = "/v1/admin/reviews";

export interface AdminReviewRecord {
  readonly id: number;
  readonly slug: string;
  readonly bookTitle: string;
  readonly bookAuthor: string;
  readonly reviewTitle: string;
  readonly summary: string;
  readonly whoIsItFor: string;
  readonly durationSeconds: number;
  readonly voice: string | null;
  readonly isSyntheticVoice: boolean;
  readonly hasAudio: boolean;
  readonly audioKey: string | null;
  readonly syncKey: string | null;
  readonly coverKey: string | null;
  readonly affiliateUrl: string | null;
  readonly affiliateLabel: string | null;
  readonly segments: readonly ParsedSyncSegment[];
  readonly status: AdminStoryStatus;
  readonly updatedAtLabel: string;
  readonly updatedBy: string | null;
}

export interface AdminReviewWritePayload {
  readonly slug: string;
  readonly book_title: string;
  readonly book_author: string;
  readonly review_title: string;
  readonly summary: string;
  readonly who_is_it_for: string;
  readonly duration_seconds: number;
  readonly voice: string | null;
  readonly is_synthetic_voice: boolean;
  readonly segments: readonly ParsedSyncSegment[];
  readonly audio_key: string | null;
  readonly sync_key: string | null;
  readonly cover_key: string | null;
  readonly affiliate_url: string | null;
  readonly affiliate_label: string | null;
}

function parseReviewStatus(row: Record<string, unknown>): AdminStoryStatus {
  if (row.hidden_at) return "hidden";
  return row.published_at ? "published" : "draft";
}

function formatUpdatedAt(value: unknown): string {
  const iso = nullableText(value);
  if (!iso) return "Chưa cập nhật";
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) return "Chưa cập nhật";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(parsed);
}

export function parseAdminReviewRecord(value: unknown): AdminReviewRecord {
  const row = object(value);
  return {
    id: numeric(row.id),
    slug: text(row.slug),
    bookTitle: text(row.book_title),
    bookAuthor: text(row.book_author),
    reviewTitle: text(row.review_title),
    summary: text(row.summary),
    whoIsItFor: text(row.who_is_it_for),
    durationSeconds: numeric(row.duration_seconds),
    voice: nullableText(row.voice),
    isSyntheticVoice: Boolean(row.is_synthetic_voice),
    hasAudio: Boolean(row.has_audio),
    audioKey: nullableText(row.audio_key),
    syncKey: nullableText(row.sync_key),
    coverKey: nullableText(row.cover_key),
    affiliateUrl: nullableText(row.affiliate_url),
    affiliateLabel: nullableText(row.affiliate_label),
    segments: parseSegments(row.segments),
    status: parseReviewStatus(row),
    updatedAtLabel: formatUpdatedAt(row.updated_at),
    updatedBy: nullableText(row.updated_by),
  };
}

export async function listAdminReviews(
  params: URLSearchParams,
  signal: AbortSignal,
): Promise<{
  items: AdminReviewRecord[];
  hasMore: boolean;
  counts: Record<string, number>;
}> {
  const page = object(
    await adminRequest(`${ADMIN_REVIEWS_PATH}?${params}`, "GET", undefined, signal),
  );
  if (!Array.isArray(page.items) || typeof page.has_more !== "boolean") {
    throw new Error("Dữ liệu danh sách review không hợp lệ.");
  }
  const countsObj = object(page.counts);
  const counts: Record<string, number> = {
    all: numeric(countsObj.all),
    published: numeric(countsObj.published),
    draft: numeric(countsObj.draft),
    hidden: numeric(countsObj.hidden),
  };
  return {
    items: page.items.map(parseAdminReviewRecord),
    hasMore: page.has_more,
    counts,
  };
}

export async function createAdminReview(
  payload: AdminReviewWritePayload,
): Promise<AdminReviewRecord> {
  return parseAdminReviewRecord(
    await adminRequest(ADMIN_REVIEWS_PATH, "POST", payload),
  );
}

export async function updateAdminReview(
  reviewId: number,
  payload: AdminReviewWritePayload,
): Promise<AdminReviewRecord> {
  return parseAdminReviewRecord(
    await adminRequest(`${ADMIN_REVIEWS_PATH}/${reviewId}`, "PUT", payload),
  );
}

export async function setAdminReviewPublished(
  reviewId: number,
  published: boolean,
): Promise<AdminReviewRecord> {
  return parseAdminReviewRecord(
    await adminRequest(`${ADMIN_REVIEWS_PATH}/${reviewId}/publication`, "PUT", {
      published,
    }),
  );
}

export async function setAdminReviewHidden(
  reviewId: number,
  hidden: boolean,
): Promise<AdminReviewRecord> {
  return parseAdminReviewRecord(
    await adminRequest(`${ADMIN_REVIEWS_PATH}/${reviewId}/visibility`, "PUT", {
      hidden,
    }),
  );
}

export async function deleteAdminReview(reviewId: number): Promise<void> {
  await adminRequest(`${ADMIN_REVIEWS_PATH}/${reviewId}`, "DELETE");
}

async function sha256Hex(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export async function uploadReviewMediaFile(
  reviewId: number,
  kind: "audio" | "sync",
  file: Blob,
): Promise<string> {
  const sha256 = await sha256Hex(file);
  const upload = object(
    await adminRequest(`${ADMIN_REVIEWS_PATH}/${reviewId}/media-upload`, "POST", {
      kind,
      sha256,
    }),
  );
  const url = text(upload.url);
  const contentType = text(upload.content_type);
  const key = text(upload.key);

  const response = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: file,
  });
  if (!response.ok) {
    throw new Error("Tải tệp audio/sync lên kho lưu trữ thất bại.");
  }
  return key;
}
