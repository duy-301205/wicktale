import { getAccessToken } from "@/features/auth";
import {
  parseClassification,
  type RightsType,
  type StoryClassification,
} from "@/features/stories";
import {
  createEmptyChapter,
  createEmptyDraft,
  type AdminMood,
  type AdminStoryStatus,
  type ChapterDraft,
  type StoryDraft,
} from "../store/useAdminStore";
import { coverUrlForKey, parseSegments } from "./adminMedia";

export const STORIES_PATH = "/v1/admin/stories";

export function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Dữ liệu quản trị không hợp lệ.");
  return value as Record<string, unknown>;
}

export function text(value: unknown): string {
  if (typeof value !== "string")
    throw new Error("Dữ liệu quản trị không hợp lệ.");
  return value;
}

export function nullableText(value: unknown): string | null {
  return value === null ? null : text(value);
}

export function numeric(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value))
    throw new Error("Dữ liệu quản trị không hợp lệ.");
  return value;
}

export async function adminRequest(
  path: string,
  method = "GET",
  body?: object,
  signal?: AbortSignal,
): Promise<unknown> {
  const token = await getAccessToken();
  const result = await fetch(
    new URL(path, process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"),
    {
      method,
      cache: "no-store",
      signal,
      body: body && JSON.stringify(body),
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body && { "Content-Type": "application/json" }),
      },
    },
  );
  if (result.status === 204) return null;
  const data: unknown = await result.json();
  if (!result.ok) {
    const detail = object(data).detail;
    if (result.status === 404 && detail === "Not Found") {
      throw new Error(
        "API quản trị chưa hỗ trợ thao tác này. Hãy tải lại trang rồi thử lại.",
      );
    }
    throw new Error(
      typeof detail === "string"
        ? detail
        : "Dữ liệu chưa hợp lệ. Hãy kiểm tra các trường bắt buộc.",
    );
  }
  return data;
}

export interface AdminStoryRecord extends StoryClassification {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly author: string;
  readonly mood: AdminMood;
  readonly rightsType: RightsType;
  readonly sourceNote: string;
  readonly genreId: string;
  readonly summary: string;
  readonly translator: string | null;
  readonly coverKey: string | null;
  readonly coverNote: string | null;
  readonly coverUrl: string;
  readonly status: AdminStoryStatus;
  readonly updatedAtLabel: string;
  readonly updatedBy: string | null;
  readonly hasAudio: boolean | null;
}

export function parseStoryRecord(value: unknown): AdminStoryRecord {
  const row = object(value);
  const mood = text(row.mood);
  if (
    mood !== "folk" &&
    mood !== "noir" &&
    mood !== "horror" &&
    mood !== "classic" &&
    mood !== "drama"
  )
    throw new Error("Mood không hợp lệ.");
  const rights = text(row.rights_type);
  if (
    rights !== "original" &&
    rights !== "public_domain" &&
    rights !== "licensed"
  )
    throw new Error("Loại quyền không hợp lệ.");
  const coverKey = nullableText(row.cover_key);
  const updated =
    nullableText(row.updated_at) ?? nullableText(row.published_at);
  return {
    ...parseClassification(row),
    id: String(numeric(row.id)),
    slug: text(row.slug),
    title: text(row.title),
    author: text(row.author),
    mood,
    rightsType: rights,
    sourceNote: text(row.source_note),
    genreId: text(row.genre_id),
    summary: text(row.summary),
    translator: nullableText(row.translator),
    coverKey,
    coverNote: nullableText(row.cover_note),
    coverUrl: coverUrlForKey(coverKey),
    status: row.hidden_at ? "hidden" : row.published_at ? "published" : "draft",
    updatedAtLabel: updated ? new Date(updated).toLocaleString("vi-VN") : "",
    updatedBy: nullableText(row.updated_by),
    hasAudio: typeof row.has_audio === "boolean" ? row.has_audio : null,
  };
}

export async function listAdminStories(
  query: URLSearchParams,
  signal: AbortSignal,
) {
  const page = object(
    await adminRequest(`${STORIES_PATH}?${query}`, "GET", undefined, signal),
  );
  if (!Array.isArray(page.items) || typeof page.has_more !== "boolean")
    throw new Error("Danh sách truyện không hợp lệ.");
  const counts = object(page.counts);
  return {
    items: page.items.map(parseStoryRecord),
    hasMore: page.has_more,
    counts: {
      all: numeric(counts.all),
      published: numeric(counts.published),
      draft: numeric(counts.draft),
      hidden: numeric(counts.hidden),
    },
  };
}

export async function changePublication(id: string, published: boolean) {
  return parseStoryRecord(
    await adminRequest(`${STORIES_PATH}/${id}/publication`, "PUT", {
      published,
    }),
  );
}

export async function loadStoryDraft(
  story: AdminStoryRecord,
): Promise<StoryDraft> {
  const items: unknown[] = [];
  for (;;) {
    const page = object(
      await adminRequest(
        `${STORIES_PATH}/${story.id}/chapters?limit=100&offset=${items.length}`,
      ),
    );
    if (
      !Array.isArray(page.items) ||
      typeof page.has_more !== "boolean" ||
      (page.has_more && !page.items.length)
    )
      throw new Error("Danh sách chương không hợp lệ.");
    items.push(...page.items);
    if (!page.has_more) break;
  }
  const draft: StoryDraft = {
    ...createEmptyDraft(),
    editingId: story.id,
    slug: story.slug,
    title: story.title,
    author: story.author,
    mood: story.mood,
    rightsType: story.rightsType,
    sourceNote: story.sourceNote,
    genreId: story.genreId,
    format: story.format,
    origin: story.origin,
    summary: story.summary,
    translator: story.translator ?? "",
    coverUrl: story.coverUrl,
    coverKey: story.coverKey,
    coverNote: story.coverNote ?? "",
  };
  if (!items.length) return draft;
  const chapters: ChapterDraft[] = items.map((item) => {
    const chapter = object(item);
    const segments = parseSegments(chapter.segments);
    return {
      ...createEmptyChapter(numeric(chapter.number)),
      title: text(chapter.title),
      slug: text(chapter.slug),
      number: numeric(chapter.number),
      rawContent: segments.map((segment) => segment.text).join("\n\n"),
      originalSegments: segments,
      duration: numeric(chapter.duration_seconds),
      voice: nullableText(chapter.voice),
      audioKey: nullableText(chapter.audio_key),
      syncKey: nullableText(chapter.sync_key),
      isSyntheticVoice: chapter.is_synthetic_voice === true,
      readOnly: !nullableText(chapter.audio_key),
    };
  });
  return {
    ...draft,
    activeChapterIndex: 0,
    chapters,
  };
}
