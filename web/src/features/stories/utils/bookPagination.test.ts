import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findSpreadForSegment, paginateBookSegments } from "./bookPagination.ts";
import type { SyncSegment } from "../types/story.ts";

function makeSegment(id: string, length: number): SyncSegment {
  return {
    id,
    text: "a".repeat(length),
    startTime: 0,
    endTime: 5,
  };
}

describe("paginateBookSegments", () => {
  it("trả về một trang rỗng khi chương chưa có đoạn nào", () => {
    assert.deepEqual(paginateBookSegments([], "md"), [[]]);
  });

  it("chia nhiều đoạn vào các trang theo ngân sách ký tự và giữ nguyên thứ tự", () => {
    const segments = [
      makeSegment("s1", 260),
      makeSegment("s2", 280),
      makeSegment("s3", 300),
      makeSegment("s4", 300),
    ];
    const pages = paginateBookSegments(segments, "md");
    assert.ok(pages.length >= 2);
    assert.deepEqual(
      pages.flat().map((s) => s.id),
      ["s1", "s2", "s3", "s4"],
    );
  });

  it("tìm đúng cặp trang (spread) chứa đoạn đang đọc", () => {
    const pages = [
      [makeSegment("p1", 10)],
      [makeSegment("p2", 10)],
      [makeSegment("p3", 10)],
      [makeSegment("p4", 10)],
    ];
    assert.equal(findSpreadForSegment(pages, "p1"), 0);
    assert.equal(findSpreadForSegment(pages, "p2"), 0);
    assert.equal(findSpreadForSegment(pages, "p3"), 1);
    assert.equal(findSpreadForSegment(pages, "missing"), 0);
  });
});
