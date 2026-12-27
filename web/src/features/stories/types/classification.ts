export const genreLabels = {
  "hien-thuc-xa-hoi": "Hiện thực xã hội",
  "tam-ly": "Tâm lý",
  "tinh-cam": "Tình cảm",
  "trao-phung": "Trào phúng",
  "bi-kich": "Bi kịch",
  "doi-thuong": "Đời thường",
  "gia-dinh": "Gia đình",
  "kinh-di": "Kinh dị",
  "trinh-tham": "Trinh thám",
  "bi-an": "Bí ẩn",
  "phieu-luu": "Phiêu lưu",
  "gia-tuong": "Giả tưởng",
  "khoa-hoc-vien-tuong": "Khoa học viễn tưởng",
  "lich-su": "Lịch sử",
  "dan-gian": "Dân gian",
  "hai-huoc": "Hài hước",
  "triet-ly": "Triết lý",
  drama: "Drama",
} as const;

export const legacyGenreLabels = {
  "co-tich": "Cổ tích",
  "hien-thuc": "Hiện thực",
} as const;

export const formatLabels = {
  short_story: "Truyện ngắn",
  novella: "Truyện vừa",
  novel: "Tiểu thuyết",
  collection: "Tập truyện",
  prose: "Tản văn",
  literary_essay: "Tùy bút",
  poetry: "Thơ",
  verse_narrative: "Truyện thơ",
  memoir: "Hồi ký",
} as const;

export const originLabels = {
  vietnamese: "Văn học Việt Nam",
  foreign: "Văn học nước ngoài",
  folklore: "Văn học dân gian",
  original: "Truyện tự sáng tác",
} as const;

export type GenreId = keyof typeof genreLabels | keyof typeof legacyGenreLabels;
export type StoryFormat = keyof typeof formatLabels;
export type StoryOrigin = keyof typeof originLabels;

export interface StoryClassification {
  readonly format: StoryFormat | null;
  readonly origin: StoryOrigin | null;
  readonly country: string | null;
  readonly publicationYear: number | null;
  readonly literaryPeriod: string | null;
}

export function optionKey<T extends Record<string, string>>(
  options: T,
  value: unknown,
): (keyof T & string) | null {
  return typeof value === "string" && Object.hasOwn(options, value)
    ? (value as keyof T & string)
    : null;
}

export function parseClassification(
  row: Record<string, unknown>,
): StoryClassification {
  return {
    format: optionKey(formatLabels, row.format),
    origin: optionKey(originLabels, row.origin),
    country: typeof row.country === "string" ? row.country : null,
    publicationYear:
      typeof row.publication_year === "number" &&
      Number.isInteger(row.publication_year) &&
      row.publication_year >= 1 &&
      row.publication_year <= 9999
        ? row.publication_year
        : null,
    literaryPeriod:
      typeof row.literary_period === "string" ? row.literary_period : null,
  };
}

export function matchesGenre(genre: GenreId, filter: string): boolean {
  return (
    filter === "" ||
    genre === filter ||
    (filter === "dan-gian" && genre === "co-tich") ||
    (filter === "hien-thuc-xa-hoi" && genre === "hien-thuc")
  );
}
