import assert from "node:assert/strict";
import { test } from "node:test";
import { getLoginDestination } from "./loginDestination.ts";

test("chọn trang mặc định theo vai trò", () => {
  assert.equal(getLoginDestination("admin", null), "/admin");
  assert.equal(getLoginDestination("member", null), "/");
  assert.equal(getLoginDestination("member", "/admin"), "/");
});

test("giữ đường dẫn đọc hợp lệ và từ chối chuyển hướng ra ngoài", () => {
  assert.equal(
    getLoginDestination("admin", "/doc/truyen-mau/chuong-1"),
    "/doc/truyen-mau/chuong-1",
  );
  assert.equal(getLoginDestination("member", "/tu-sach"), "/tu-sach");
  assert.equal(getLoginDestination("admin", "//example.com"), "/admin");
});
