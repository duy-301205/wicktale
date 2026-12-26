import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCoverUrl } from "./coverUrl.ts";

test("ghép object key với tên miền ảnh công khai", () => {
  assert.equal(
    buildCoverUrl("https://covers.example.com/", "stories/1/bìa truyện.webp"),
    "https://covers.example.com/stories/1/b%C3%ACa%20truy%E1%BB%87n.webp",
  );
});

test("từ chối tên miền và object key không hợp lệ", () => {
  const domain = "https://covers.example.com";
  assert.equal(
    buildCoverUrl("http://covers.example.com", "cover.webp"),
    undefined,
  );
  assert.equal(buildCoverUrl(domain, "../cover.webp"), undefined);
  assert.equal(
    buildCoverUrl(domain, "//other.example.com/cover.webp"),
    undefined,
  );
  assert.equal(buildCoverUrl(domain, "cover.jpg"), undefined);
});
