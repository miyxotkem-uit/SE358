import assert from "node:assert/strict";
import test from "node:test";
import { safeReturnTo } from "./navigation.ts";

test("returnTo nhận route động đã khai báo và giữ query/selection an toàn", () => {
  assert.equal(
    safeReturnTo("/chien-dich/demo?view=ca#ca-shift-1"),
    "/chien-dich/demo?view=ca#ca-shift-1",
  );
  assert.equal(
    safeReturnTo("/dieu-phoi/chien-dich/a/hoat-dong/b/ca/c/chinh-sua"),
    "/dieu-phoi/chien-dich/a/hoat-dong/b/ca/c/chinh-sua",
  );
  assert.equal(
    safeReturnTo("/chien-dich/a/ca/b/dang-ky"),
    "/chien-dich/a/ca/b/dang-ky",
  );
  assert.equal(safeReturnTo("/lich-ca-nhan"), "/lich-ca-nhan");
});

test("returnTo từ chối URL ngoài, Auth loop, route dev/Sprint 2 và URL không tồn tại", () => {
  for (const input of [
    null,
    undefined,
    "//outside.test",
    "https://outside.test",
    "/\\outside.test",
    "/chien-dich\n",
    "/dang-nhap?returnTo=/dang-nhap",
    "/__dev/components",
    "/lich-cua-toi",
    "/dieu-phoi/chien-dich/a/tinh-nguyen-vien",
    "/khong-ton-tai",
  ]) {
    assert.equal(safeReturnTo(input), "/", String(input));
  }
  assert.equal(safeReturnTo("/chien-dich/a#khong-hop-le"), "/chien-dich/a");
});
