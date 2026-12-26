export interface ParsedSyncSegment {
  readonly id: string;
  readonly text: string;
  readonly startTime: number;
  readonly endTime: number;
}

export interface ParsedSyncFile {
  readonly version: number;
  readonly chapterId: string;
  readonly duration: number;
  readonly segments: readonly ParsedSyncSegment[];
}

export interface SyncValidationResult {
  readonly valid: boolean;
  readonly message: string;
  readonly parsed?: ParsedSyncFile;
}

/**
 * Tách văn bản chương thành các đoạn văn sạch (bỏ dòng trống, chuẩn hóa khoảng trắng).
 */
export function splitChapterParagraphs(rawText: string): readonly string[] {
  return rawText
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n+|\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/**
 * Kiểm tra file sync.json có hợp lệ và khớp với danh sách đoạn văn của chương hay không.
 */
export function validateSyncAgainstParagraphs(
  rawJson: string,
  paragraphs: readonly string[],
): SyncValidationResult {
  if (!rawJson.trim()) {
    return { valid: false, message: "Chưa có nội dung sync.json." };
  }

  let data: unknown;
  try {
    data = JSON.parse(rawJson);
  } catch {
    return {
      valid: false,
      message: "File sync.json không đúng định dạng JSON.",
    };
  }

  if (typeof data !== "object" || data === null) {
    return { valid: false, message: "Cấu trúc sync.json không hợp lệ." };
  }

  const record = data as Record<string, unknown>;
  if (!Array.isArray(record.segments)) {
    return { valid: false, message: "Thiếu mảng segments trong sync.json." };
  }
  if (
    record.version !== 1 ||
    typeof record.duration !== "number" ||
    !Number.isFinite(record.duration) ||
    record.duration <= 0
  ) {
    return {
      valid: false,
      message: "sync.json cần version 1 và thời lượng lớn hơn 0.",
    };
  }

  const segments: ParsedSyncSegment[] = [];
  const ids = new Set<string>();
  let previousEnd = 0;
  for (const item of record.segments) {
    if (typeof item !== "object" || item === null) {
      return { valid: false, message: "Có phần tử segment không hợp lệ." };
    }
    const seg = item as Record<string, unknown>;
    if (
      typeof seg.id !== "string" ||
      !seg.id ||
      seg.id.length > 120 ||
      ids.has(seg.id) ||
      typeof seg.text !== "string" ||
      typeof seg.startTime !== "number" ||
      typeof seg.endTime !== "number" ||
      !Number.isFinite(seg.startTime) ||
      !Number.isFinite(seg.endTime) ||
      seg.startTime < previousEnd ||
      seg.endTime < seg.startTime ||
      seg.endTime > record.duration
    ) {
      return {
        valid: false,
        message: "Segment thiếu id, text hoặc mốc thời gian không hợp lệ.",
      };
    }
    segments.push({
      id: seg.id,
      text: seg.text.trim(),
      startTime: seg.startTime,
      endTime: seg.endTime,
    });
    ids.add(seg.id);
    previousEnd = seg.endTime;
  }

  if (paragraphs.length === 0) {
    return {
      valid: false,
      message: "Vui lòng nhập nội dung chương ở bước 2 trước khi kiểm tra.",
    };
  }

  if (segments.length !== paragraphs.length) {
    return {
      valid: false,
      message: `Số đoạn không khớp: văn bản có ${paragraphs.length} đoạn, sync.json có ${segments.length} đoạn.`,
    };
  }

  for (let i = 0; i < paragraphs.length; i += 1) {
    if (segments[i]?.text !== paragraphs[i]) {
      return {
        valid: false,
        message: `Đoạn ${i + 1} trong sync.json không khớp với nội dung văn bản.`,
      };
    }
  }

  return {
    valid: true,
    message: `Khớp hoàn toàn ${segments.length} đoạn văn bản.`,
    parsed: {
      version: typeof record.version === "number" ? record.version : 1,
      chapterId:
        typeof record.chapterId === "string" ? record.chapterId : "chapter-01",
      duration: typeof record.duration === "number" ? record.duration : 0,
      segments,
    },
  };
}
