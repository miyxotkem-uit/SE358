import { test } from "node:test";
import assert from "node:assert/strict";
import { afterConfirmed } from "./after-confirmed.ts";

test("lưu ảnh chỉ khi lệnh confirmed, kể cả kết quả lấy từ Kiểm tra kết quả", async () => {
  const saved: string[] = [];
  const then = async (record: { id: string }) => {
    saved.push(record.id);
  };
  await afterConfirmed({ status: "confirmed", snapshot: { id: "c1" } }, then);
  await afterConfirmed({ status: "unknown" }, then);
  await afterConfirmed({ status: "pending" }, then);
  await afterConfirmed({ status: "rejected", code: "STALE_VERSION", message: "x" }, then);
  assert.deepEqual(saved, ["c1"]);
});

test("trả nguyên kết quả lệnh sau khi chạy việc phụ", async () => {
  const outcome = { status: "confirmed" as const, snapshot: { id: "c2" } };
  assert.equal(await afterConfirmed(outcome, async () => {}), outcome);
  assert.equal(await afterConfirmed(outcome), outcome);
});
