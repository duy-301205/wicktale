import assert from "node:assert/strict";
import { test } from "node:test";
import { heardMilliseconds } from "./listeningTime.ts";

test("tính thời gian nghe theo đồng hồ ở tốc độ 1.5x", () => {
  assert.equal(
    heardMilliseconds(
      { position: 2, time: 1000 },
      { position: 3.5, time: 2000 },
      1.5,
    ),
    1000,
  );
});

test("không tính đệm, tua lùi hoặc nhảy xa về phía trước", () => {
  const before = { position: 10, time: 1000 };
  for (const position of [10, 3, 30]) {
    assert.equal(heardMilliseconds(before, { position, time: 2000 }, 1), 0);
  }
});
