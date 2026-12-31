import type {
  Story,
  RightsType,
  StoryChapter,
  StoryMood,
  SyncSegment,
} from "../types/story";
import { buildCoverUrl } from "./coverUrl";
import { formatPlaybackTime } from "./syncUtils";
import {
  genreLabels,
  legacyGenreLabels,
  optionKey,
  parseClassification,
} from "../types/classification";

const GENRES = { ...genreLabels, ...legacyGenreLabels };
const RIGHTS: Record<RightsType, string> = {
  original: "Tự biên soạn",
  public_domain: "Phạm vi công cộng",
  licensed: "Được cấp phép",
};

export function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid API response");
  return value as Record<string, unknown>;
}

function requiredText(value: unknown): string {
  if (typeof value !== "string") throw new Error("Invalid API text");
  return value;
}

function number(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value))
    throw new Error("Invalid API number");
  return value;
}

export function readCount(value: unknown): number | undefined {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : undefined;
}

export async function storyRequest(
  path: string,
  signal: AbortSignal,
  token?: string,
  mutation?: {
    method: "PUT" | "DELETE" | "POST" | "PATCH";
    body?: object;
    keepalive?: boolean;
  },
): Promise<unknown> {
  const response = await fetch(
    new URL(path, process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"),
    {
      signal,
      method: mutation?.method,
      body: mutation?.body ? JSON.stringify(mutation.body) : undefined,
      keepalive: mutation?.keepalive,
      cache: "no-store",
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(mutation?.body && { "Content-Type": "application/json" }),
      },
    },
  );
  if (!mutation && response.status === 404) return null;
  if (!response.ok) throw new Error(`Story API HTTP ${response.status}`);
  if (response.status === 204) return null;
  return response.json();
}

export async function list(
  path: string,
  signal: AbortSignal,
  token?: string,
): Promise<unknown[]> {
  const items: unknown[] = [];
  for (;;) {
    const query = new URLSearchParams({
      limit: "100",
      offset: String(items.length),
    });
    const page = record(await storyRequest(`${path}?${query}`, signal, token));
    if (!Array.isArray(page.items) || typeof page.has_more !== "boolean")
      throw new Error("Invalid story page");
    if (page.items.length === 0 && page.has_more)
      throw new Error("Invalid story pagination");
    items.push(...page.items);
    if (!page.has_more) return items;
  }
}

function parseSegment(value: unknown): SyncSegment {
  const row = record(value);
  return {
    id: requiredText(row.id),
    text: requiredText(row.text),
    startTime: number(row.startTime),
    endTime: number(row.endTime),
  };
}

export function parseChapter(value: unknown): StoryChapter {
  const row = record(value);
  const durationSeconds = number(row.duration_seconds);
  return {
    id: String(number(row.id)),
    slug: requiredText(row.slug),
    number: number(row.number),
    title: requiredText(row.title),
    durationSeconds,
    durationLabel: formatPlaybackTime(durationSeconds),
    voice: typeof row.voice === "string" ? row.voice : "",
    isSyntheticVoice: row.is_synthetic_voice === true,
    hasAudio: row.has_audio === true,
    segments: Array.isArray(row.segments) ? row.segments.map(parseSegment) : [],
  };
}

export function parseStory(
  value: unknown,
  chapters: StoryChapter[] = [],
): Story {
  const row = record(value);
  const genre = requiredText(row.genre_id);
  const genreId = optionKey(GENRES, genre) ?? "doi-thuong";
  const rights = requiredText(row.rights_type);
  if (!Object.hasOwn(RIGHTS, rights)) throw new Error("Invalid story rights");
  const rightsType = rights as RightsType;
  const mood: StoryMood =
    row.mood === "noir" || row.mood === "horror" ? row.mood : "folk";
  const coverBase = process.env.NEXT_PUBLIC_COVER_BASE_URL;
  const coverUrl =
    coverBase && typeof row.cover_key === "string"
      ? buildCoverUrl(coverBase, row.cover_key)
      : undefined;
  return {
    ...parseClassification(row),
    id: String(number(row.id)),
    slug: requiredText(row.slug),
    title: requiredText(row.title),
    author: requiredText(row.author),
    genreId,
    genreLabel: GENRES[genreId],
    mood,
    rightsType,
    rightsLabel: RIGHTS[rightsType],
    sourceNote: requiredText(row.source_note),
    summary: requiredText(row.summary),
    translator: typeof row.translator === "string" ? row.translator : undefined,
    coverUrl: coverUrl ?? "",
    coverNote: typeof row.cover_note === "string" ? row.cover_note : "",
    viewsCount: readCount(row.views_count) ?? 0,
    commentsCount: readCount(row.comments_count) ?? 0,
    chapterCount: readCount(row.chapter_count) ?? chapters.length,
    chapters,
    totalDurationLabel: formatPlaybackTime(
      chapters.reduce((sum, chapter) => sum + chapter.durationSeconds, 0),
    ),
  };
}

export async function loadCatalog(query: URLSearchParams, signal: AbortSignal) {
  const page = record(await storyRequest(`/v1/stories?${query}`, signal));
  if (!Array.isArray(page.items) || typeof page.has_more !== "boolean")
    throw new Error("Invalid catalog page");
  return {
    items: page.items.map((row) => parseStory(row)),
    hasMore: page.has_more,
  };
}

export async function loadRecentStories(
  signal: AbortSignal,
  limit = 7,
): Promise<Story[]> {
  const page = record(
    await storyRequest(`/v1/stories?limit=${limit}`, signal),
  );
  if (!Array.isArray(page.items)) throw new Error("Invalid story page");
  return page.items.map((row) => parseStory(row));
}

const CACHE_TTL_MS = 5 * 60 * 1000;
const storyCache = new Map<string, { value: Story; expiresAt: number }>();
const chapterCache = new Map<
  string,
  { value: StoryChapter; expiresAt: number }
>();

export function getCachedStory(slug: string): Story | undefined {
  const entry = storyCache.get(slug);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    storyCache.delete(slug);
    return undefined;
  }
  return entry.value;
}

export function getCachedChapter(
  slug: string,
  chapter: string,
): StoryChapter | undefined {
  const key = `${slug}/${chapter}`;
  const entry = chapterCache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    chapterCache.delete(key);
    return undefined;
  }
  return entry.value;
}

export async function loadStory(
  slug: string,
  signal: AbortSignal,
): Promise<Story | null> {
  const cached = getCachedStory(slug);
  if (cached) return cached;

  const path = `/v1/stories/${encodeURIComponent(slug)}`;
  const [story, chapters] = await Promise.all([
    storyRequest(path, signal),
    list(`${path}/chapters`, signal).catch(() => []),
  ]);
  if (story === null) return null;
  const parsed = parseStory(story, chapters.map(parseChapter));
  storyCache.set(slug, { value: parsed, expiresAt: Date.now() + CACHE_TTL_MS });
  return parsed;
}

export async function recordStoryView(slug: string, signal: AbortSignal) {
  const key = "wicktale-view-visitor";
  const stored = localStorage.getItem(key);
  const visitorId =
    stored && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(stored)
      ? stored
      : crypto.randomUUID();
  if (stored !== visitorId) localStorage.setItem(key, visitorId);
  const row = record(
    await storyRequest(
      `/v1/stories/${encodeURIComponent(slug)}/views`,
      signal,
      undefined,
      { method: "POST", body: { visitor_id: visitorId } },
    ),
  );
  return readCount(row.views_count);
}

export async function loadChapter(
  slug: string,
  chapter: string,
  token: string,
  signal: AbortSignal,
): Promise<StoryChapter> {
  const cached = getCachedChapter(slug, chapter);
  if (cached) return cached;

  const path = `/v1/stories/${encodeURIComponent(slug)}/chapters/${encodeURIComponent(chapter)}`;
  const parsed = parseChapter(await storyRequest(path, signal, token));
  chapterCache.set(`${slug}/${chapter}`, {
    value: parsed,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
  return parsed;
}

export async function prefetchChapter(
  slug: string,
  chapter: string,
  token: string,
  signal: AbortSignal,
): Promise<void> {
  if (getCachedChapter(slug, chapter)) return;
  try {
    await loadChapter(slug, chapter, token, signal);
  } catch {
    // Bỏ qua lỗi khi tải trước ngầm
  }
}

export async function loadAudioUrl(
  slug: string,
  chapter: string,
  token: string,
  signal: AbortSignal,
): Promise<string | undefined> {
  const path = `/v1/stories/${encodeURIComponent(slug)}/chapters/${encodeURIComponent(chapter)}/media`;
  const media = record(await storyRequest(path, signal, token));
  const url =
    typeof media.audio_url === "string" ? new URL(media.audio_url) : undefined;
  return url?.protocol === "https:" ? url.href : undefined;
}
