import type { SyncSegment } from "../types/story";

export type BookFontSize = "sm" | "md" | "lg";

const CHAR_BUDGET: Record<BookFontSize, number> = {
  sm: 820,
  md: 640,
  lg: 480,
};

const FIRST_PAGE_HEADER_COST = 200;
const PARAGRAPH_BREAK_COST = 90;

export function paginateBookSegments(
  segments: readonly SyncSegment[],
  fontSize: BookFontSize,
): SyncSegment[][] {
  if (segments.length === 0) return [[]];

  const budget = CHAR_BUDGET[fontSize];
  const pages: SyncSegment[][] = [];
  let current: SyncSegment[] = [];
  let used = FIRST_PAGE_HEADER_COST;

  for (const segment of segments) {
    const cost = segment.text.length + PARAGRAPH_BREAK_COST;
    if (current.length > 0 && used + cost > budget) {
      pages.push(current);
      current = [segment];
      used = cost;
    } else {
      current.push(segment);
      used += cost;
    }
  }

  if (current.length > 0) {
    pages.push(current);
  }

  return pages;
}

export function findSpreadForSegment(
  pages: readonly (readonly SyncSegment[])[],
  segmentId: string,
): number {
  const pageIndex = pages.findIndex((page) =>
    page.some((segment) => segment.id === segmentId),
  );
  if (pageIndex < 0) return 0;
  return Math.floor(pageIndex / 2);
}
