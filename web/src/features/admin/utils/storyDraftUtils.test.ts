import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  splitChapterParagraphs,
  validateSyncAgainstParagraphs,
} from "./storyDraftUtils.ts";

describe("splitChapterParagraphs", () => {
  it("tách đoạn văn và bỏ qua dòng trống", () => {
    const raw = "  Đoạn một.\n\n\nĐoạn hai.  \r\nĐoạn ba.\n  ";
    assert.deepEqual(splitChapterParagraphs(raw), [
      "Đoạn một.",
      "Đoạn hai.",
      "Đoạn ba.",
    ]);
  });
});

describe("validateSyncAgainstParagraphs", () => {
  const paragraphs = ["Đoạn một.", "Đoạn hai."];

  it("báo lỗi khi JSON sai cú pháp", () => {
    const res = validateSyncAgainstParagraphs("{invalid", paragraphs);
    assert.equal(res.valid, false);
  });

  it("báo lỗi khi số đoạn không khớp", () => {
    const json = JSON.stringify({
      version: 1,
      chapterId: "ch-01",
      duration: 10,
      segments: [{ id: "p001", text: "Đoạn một.", startTime: 0, endTime: 5 }],
    });
    const res = validateSyncAgainstParagraphs(json, paragraphs);
    assert.equal(res.valid, false);
  });

  it("báo lỗi khi chữ trong segment lệch với văn bản", () => {
    const json = JSON.stringify({
      version: 1,
      chapterId: "ch-01",
      duration: 10,
      segments: [
        { id: "p001", text: "Đoạn một.", startTime: 0, endTime: 5 },
        { id: "p002", text: "Đoạn khác.", startTime: 5, endTime: 10 },
      ],
    });
    const res = validateSyncAgainstParagraphs(json, paragraphs);
    assert.equal(res.valid, false);
  });

  it("hợp lệ khi số đoạn và chữ khớp hoàn toàn", () => {
    const json = JSON.stringify({
      version: 1,
      chapterId: "ch-01",
      duration: 10,
      segments: [
        { id: "p001", text: "Đoạn một.", startTime: 0, endTime: 5 },
        { id: "p002", text: "Đoạn hai.", startTime: 5, endTime: 10 },
      ],
    });
    const res = validateSyncAgainstParagraphs(json, paragraphs);
    assert.equal(res.valid, true);
    assert.equal(res.parsed?.segments.length, 2);
  });

  it("từ chối các đoạn có thời gian chồng nhau", () => {
    const json = JSON.stringify({
      version: 1,
      duration: 10,
      segments: [
        { id: "p001", text: paragraphs[0], startTime: 0, endTime: 6 },
        { id: "p002", text: paragraphs[1], startTime: 5, endTime: 10 },
      ],
    });
    assert.equal(validateSyncAgainstParagraphs(json, paragraphs).valid, false);
  });
});
