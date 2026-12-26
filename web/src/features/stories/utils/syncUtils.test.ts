import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { SyncSegment } from "../types/story";
import { findActiveSegmentIndex, formatPlaybackTime } from "./syncUtils.ts";

const SAMPLE_SEGMENTS: readonly SyncSegment[] = [
  { id: "p001", text: "Đoạn 1", startTime: 0, endTime: 10 },
  { id: "p002", text: "Đoạn 2", startTime: 10, endTime: 25 },
  { id: "p003", text: "Đoạn 3", startTime: 25, endTime: 40 },
  { id: "p004", text: "Đoạn 4", startTime: 42, endTime: 55 },
];

describe("findActiveSegmentIndex", () => {
  it("trả về -1 khi danh sách rỗng hoặc thời gian âm", () => {
    assert.equal(findActiveSegmentIndex([], 5), -1);
    assert.equal(findActiveSegmentIndex(SAMPLE_SEGMENTS, -1), -1);
  });

  it("tìm đúng đoạn đầu, giữa và cuối theo mốc thời gian", () => {
    assert.equal(findActiveSegmentIndex(SAMPLE_SEGMENTS, 0), 0);
    assert.equal(findActiveSegmentIndex(SAMPLE_SEGMENTS, 9.9), 0);
    assert.equal(findActiveSegmentIndex(SAMPLE_SEGMENTS, 10), 1);
    assert.equal(findActiveSegmentIndex(SAMPLE_SEGMENTS, 25.5), 2);
    assert.equal(findActiveSegmentIndex(SAMPLE_SEGMENTS, 45), 3);
  });

  it("giữ đoạn trước đó khi rơi vào khoảng lặng giữa 2 đoạn", () => {
    assert.equal(findActiveSegmentIndex(SAMPLE_SEGMENTS, 41), 2);
  });

  it("giữ đoạn cuối khi thời gian vượt quá endTime cuối", () => {
    assert.equal(findActiveSegmentIndex(SAMPLE_SEGMENTS, 100), 3);
  });
});

describe("formatPlaybackTime", () => {
  it("định dạng mm:ss chuẩn xác", () => {
    assert.equal(formatPlaybackTime(0), "00:00");
    assert.equal(formatPlaybackTime(65), "01:05");
    assert.equal(formatPlaybackTime(125.9), "02:05");
    assert.equal(formatPlaybackTime(-5), "00:00");
  });
});
