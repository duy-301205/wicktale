import type { StoryDraft } from "../store/useAdminStore";
import {
  adminRequest,
  object,
  parseStoryRecord,
  STORIES_PATH,
  text,
} from "./adminApi";
import { asWebp } from "./adminMedia";
import {
  splitChapterParagraphs,
  validateSyncAgainstParagraphs,
} from "./storyDraftUtils";

function slugify(title: string) {
  return (
    title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 150)
      .replace(/^-+|-+$/g, "") || `truyen-${crypto.randomUUID()}`
  );
}

export async function sha256Hex(blob: Blob): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  return Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export async function upload(
  path: string,
  blob: Blob,
  kind?: "audio" | "sync",
  knownHash?: string,
): Promise<string> {
  const sha256 = knownHash ?? (await sha256Hex(blob));
  const ticket = object(
    await adminRequest(path, "POST", { sha256, ...(kind && { kind }) }),
  );
  const url = new URL(text(ticket.url));
  if (
    url.protocol !== "https:" ||
    !url.hostname.endsWith(".r2.cloudflarestorage.com")
  ) {
    throw new Error("Link tải lên không hợp lệ.");
  }
  const result = await fetch(url, {
    method: "PUT",
    headers: { "Content-Type": text(ticket.content_type) },
    body: blob,
  });
  if (!result.ok)
    throw new Error(`R2 từ chối file tải lên (HTTP ${result.status}).`);
  return text(ticket.key);
}

export function keepsExistingAudio(
  draft: StoryDraft,
  paragraphs: readonly string[],
) {
  return Boolean(
    draft.audioKey &&
    draft.originalSegments.length === paragraphs.length &&
    draft.originalSegments.every(
      (segment, index) => segment.text === paragraphs[index],
    ),
  );
}

function preserveIds(
  draft: StoryDraft,
  paragraphs: readonly string[],
): string[] {
  const available = new Map<string, string[]>();
  for (const segment of draft.originalSegments) {
    const ids = available.get(segment.text) ?? [];
    ids.push(segment.id);
    available.set(segment.text, ids);
  }
  return paragraphs.map(
    (paragraph) =>
      available.get(paragraph)?.shift() ?? `p-${crypto.randomUUID()}`,
  );
}

export async function publishStory(
  draft: StoryDraft,
  coverFile: File | null,
  audioFile: File | null,
  rememberDraft: (patch: Partial<StoryDraft>) => void,
) {
  const paragraphs = splitChapterParagraphs(draft.rawContent);
  const sync = validateSyncAgainstParagraphs(
    draft.syncRawJson,
    paragraphs,
  ).parsed;
  const keepAudio =
    !draft.readOnly &&
    !draft.audioFileName &&
    keepsExistingAudio(draft, paragraphs);
  const newAudio = !draft.readOnly && audioFile && sync && !draft.sampleSync;
  if (
    !draft.readOnly &&
    !keepAudio &&
    !newAudio &&
    (draft.audioKey || draft.audioFileName || draft.syncRawJson)
  ) {
    throw new Error(
      "Chọn lại MP3 và sync.json thật hoặc chọn xuất bản dạng chỉ đọc.",
    );
  }
  const metadata = {
    slug: draft.slug || slugify(draft.title),
    title: draft.title.trim(),
    author: draft.author.trim(),
    mood: draft.mood,
    genre_id: draft.genreId.trim() || "doi-thuong",
    summary: draft.summary.trim() || paragraphs[0].slice(0, 350),
    rights_type: draft.rightsType,
    source_note: draft.sourceNote.trim(),
    translator: draft.translator.trim() || null,
    cover_note: draft.coverNote.trim() || null,
  };
  let id = draft.editingId;
  if (!id) {
    id = parseStoryRecord(
      await adminRequest(STORIES_PATH, "POST", metadata),
    ).id;
    rememberDraft({ editingId: id, slug: metadata.slug });
  }
  const root = `${STORIES_PATH}/${id}`;
  let coverKey = draft.coverKey;
  if (coverFile || !coverKey) {
    let source: Blob;
    if (coverFile) source = coverFile;
    else {
      if (!draft.coverUrl.startsWith("/covers/"))
        throw new Error("Hãy chọn ảnh bìa.");
      const response = await fetch(draft.coverUrl);
      if (!response.ok) throw new Error("Chưa thể đọc ảnh bìa đã chọn.");
      source = await response.blob();
    }
    coverKey = await upload(`${root}/cover/upload`, await asWebp(source));
  }

  const stableIds = preserveIds(draft, paragraphs);
  let segments = paragraphs.map((paragraph, index) => ({
    id: stableIds[index],
    text: paragraph,
    startTime: 0,
    endTime: 0,
  }));
  let audioKey: string | null = null;
  let syncKey: string | null = null;
  let duration = 0;
  let voice: string | null = null;
  if (keepAudio) {
    segments = draft.originalSegments.map((segment) => ({ ...segment }));
    audioKey = draft.audioKey;
    syncKey = draft.syncKey;
    duration = draft.duration;
    voice = draft.voice;
  } else if (newAudio) {
    duration = sync.duration;
    const raw = object(JSON.parse(draft.syncRawJson));
    voice = typeof raw.voice === "string" ? raw.voice : null;
    segments = sync.segments.map((segment, index) => ({
      ...segment,
      id: stableIds[index],
    }));
    const path = `${root}/chapters/${draft.chapterNumber}/upload`;
    if (!draft.originalSegments.length)
      segments = sync.segments.map((segment) => ({ ...segment }));
    // Match Python's json.dumps(..., ensure_ascii=False) for chapter content hashes.
    const canonical = `[${segments
      .map(
        (segment) =>
          `{"id": ${JSON.stringify(segment.id)}, "text": ${JSON.stringify(segment.text)}}`,
      )
      .join(", ")}]`;
    const contentHash = `sha256:${await sha256Hex(new Blob([canonical]))}`;
    const syncFile = new Blob(
      [JSON.stringify({ ...raw, contentHash, segments })],
      {
        type: "application/json",
      },
    );
    [audioKey, syncKey] = await Promise.all([
      upload(path, audioFile, "audio"),
      upload(path, syncFile, "sync"),
    ]);
  }
  await adminRequest(`${root}/edition`, "PUT", {
    story: { ...metadata, cover_key: coverKey },
    chapter: {
      number: draft.chapterNumber,
      slug: draft.chapterSlug,
      title: draft.chapterTitle.trim(),
      duration_seconds: duration,
      voice,
      is_synthetic_voice: keepAudio
        ? draft.isSyntheticVoice
        : Boolean(newAudio && draft.isSyntheticVoice),
      segments,
      audio_key: audioKey,
      sync_key: syncKey,
    },
  });
}
