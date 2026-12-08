import type { CommandOutcome } from "@/contracts/ports";

/** Chạy việc phụ (ví dụ lưu ảnh) chỉ khi lệnh đã xác nhận: cả lần lưu đầu lẫn lần "Kiểm tra kết quả". */
export async function afterConfirmed<T>(
  outcome: CommandOutcome<T>,
  then?: (record: T) => Promise<void>,
): Promise<CommandOutcome<T>> {
  if (outcome.status === "confirmed" && then) await then(outcome.snapshot);
  return outcome;
}
