import { parseChapter, parseStory, record, storyRequest } from "./storyApi";

export interface ReadingProgress {
  readonly chapterNumber: number;
  readonly segmentId: string | null;
  readonly positionSeconds: number;
  readonly completed: boolean;
}

function parseProgress(value: unknown): ReadingProgress | null {
  if (value === null) return null;
  const row = record(value);
  if (
    typeof row.chapter_number !== "number" ||
    !Number.isInteger(row.chapter_number) ||
    typeof row.position_seconds !== "number" ||
    !Number.isFinite(row.position_seconds) ||
    typeof row.completed !== "boolean" ||
    (row.segment_id !== null && typeof row.segment_id !== "string")
  )
    throw new Error("Invalid reading progress");
  return {
    chapterNumber: row.chapter_number,
    segmentId: row.segment_id,
    positionSeconds: row.position_seconds,
    completed: row.completed,
  };
}

const progressPath = (slug: string) =>
  `/v1/me/progress/${encodeURIComponent(slug)}`;
const bookmarkPath = (slug: string) =>
  `/v1/me/library/${encodeURIComponent(slug)}`;

export async function readProgress(
  slug: string,
  token: string,
  signal: AbortSignal,
) {
  return parseProgress(await storyRequest(progressPath(slug), signal, token));
}

export async function writeProgress(
  slug: string,
  chapterSlug: string,
  progress: Omit<ReadingProgress, "chapterNumber">,
  token: string,
) {
  await storyRequest(progressPath(slug), new AbortController().signal, token, {
    method: "PUT",
    keepalive: true,
    body: {
      chapter_slug: chapterSlug,
      segment_id: progress.segmentId,
      position_seconds: progress.positionSeconds,
      completed: progress.completed,
    },
  });
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("wicktale:progress-saved"));
  }
}

export async function readBookmark(
  slug: string,
  token: string,
  signal: AbortSignal,
): Promise<boolean> {
  const result = record(await storyRequest(bookmarkPath(slug), signal, token));
  if (typeof result.saved !== "boolean") throw new Error("Invalid bookmark");
  return result.saved;
}

export async function writeBookmark(
  slug: string,
  saved: boolean,
  token: string,
) {
  await storyRequest(bookmarkPath(slug), new AbortController().signal, token, {
    method: saved ? "PUT" : "DELETE",
  });
}

function parseLibraryEntry(value: unknown) {
  const item = record(value);
  if (typeof item.saved !== "boolean") throw new Error("Invalid library entry");
  return {
    story: parseStory(item.story),
    progress: parseProgress(item.progress),
    saved: item.saved,
    chapter: item.chapter == null ? null : parseChapter(item.chapter),
  };
}

export async function loadLibrary(
  token: string,
  query: URLSearchParams,
  signal: AbortSignal,
) {
  const page = record(
    await storyRequest(`/v1/me/library?${query}`, signal, token),
  );
  if (!Array.isArray(page.items) || typeof page.has_more !== "boolean")
    throw new Error("Invalid library page");
  const counts = record(page.counts);
  const { all, saved, reading, completed } = counts;
  if (
    typeof all !== "number" ||
    typeof saved !== "number" ||
    typeof reading !== "number" ||
    typeof completed !== "number"
  )
    throw new Error("Invalid library counts");
  return {
    items: page.items.map(parseLibraryEntry),
    hasMore: page.has_more,
    counts: { all, saved, reading, completed },
  };
}

export interface TodayActivity {
  readonly date: string;
  readonly readingSeconds: number;
  readonly listeningSeconds: number;
  readonly streakDays: number;
  readonly dailyGoal: {
    readonly targetSeconds: number;
    readonly progressSeconds: number;
    readonly completed: boolean;
  };
}

function parseTodayActivity(value: unknown): TodayActivity {
  const row = record(value);
  const goal = record(row.daily_goal);
  if (
    typeof row.date !== "string" ||
    typeof row.reading_seconds !== "number" ||
    typeof row.listening_seconds !== "number" ||
    typeof row.streak_days !== "number" ||
    typeof goal.target_seconds !== "number" ||
    typeof goal.progress_seconds !== "number" ||
    typeof goal.completed !== "boolean"
  ) {
    throw new Error("Invalid today activity");
  }
  return {
    date: row.date,
    readingSeconds: row.reading_seconds,
    listeningSeconds: row.listening_seconds,
    streakDays: row.streak_days,
    dailyGoal: {
      targetSeconds: goal.target_seconds,
      progressSeconds: goal.progress_seconds,
      completed: goal.completed,
    },
  };
}

export async function loadTodayActivity(token: string, signal: AbortSignal) {
  return parseTodayActivity(
    await storyRequest("/v1/me/activity/today", signal, token),
  );
}

export async function loadReadingQueue(token: string, signal: AbortSignal) {
  const page = record(
    await storyRequest("/v1/me/library?status=reading&limit=4", signal, token),
  );
  if (!Array.isArray(page.items)) throw new Error("Invalid library page");
  return page.items
    .map(parseLibraryEntry)
    .flatMap(({ story, chapter, progress }) =>
      chapter && progress && !progress.completed
        ? [{ story, chapter, progress }]
        : [],
    );
}
