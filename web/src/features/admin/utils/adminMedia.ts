import type { ParsedSyncSegment } from "./storyDraftUtils";

export function coverUrlForKey(key: string | null): string {
  const base = process.env.NEXT_PUBLIC_COVER_BASE_URL;
  return key && base
    ? `${base.replace(/\/+$/, "")}/${key.split("/").map(encodeURIComponent).join("/")}`
    : "/covers/ngon-den-duoi-hien-mua.jpg";
}

export function parseSegments(value: unknown): ParsedSyncSegment[] {
  if (!Array.isArray(value)) throw new Error("Danh sách đoạn không hợp lệ.");
  return value.map((entry: unknown) => {
    if (!entry || typeof entry !== "object")
      throw new Error("Đoạn văn không hợp lệ.");
    const row = entry as Record<string, unknown>;
    if (
      typeof row.id !== "string" ||
      typeof row.text !== "string" ||
      typeof row.startTime !== "number" ||
      !Number.isFinite(row.startTime) ||
      typeof row.endTime !== "number" ||
      !Number.isFinite(row.endTime)
    )
      throw new Error("Đoạn văn không hợp lệ.");
    return {
      id: row.id,
      text: row.text,
      startTime: row.startTime,
      endTime: row.endTime,
    };
  });
}

export async function asWebp(source: Blob): Promise<Blob> {
  if (source.type === "image/webp") return source;
  const bitmap = await createImageBitmap(source);
  try {
    const canvas = document.createElement("canvas");
    const ratio = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Không thể chuyển ảnh bìa.");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) =>
      canvas.toBlob(
        (blob) => {
          if (blob?.type === "image/webp") resolve(blob);
          else reject(new Error("Không thể chuyển ảnh bìa sang WebP."));
        },
        "image/webp",
        0.86,
      ),
    );
  } finally {
    bitmap.close();
  }
}
