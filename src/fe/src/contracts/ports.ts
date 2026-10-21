/** Port dùng chung cho adapter; mỗi HM định nghĩa DTO và operation riêng. */
export interface Clock {
  now: () => string;
}

/** Chỉ dành cho kịch bản mock, không dùng để quyết định cutoff thật. */
export function createFixedClock(instant: string): Clock {
  if (
    !/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(instant) ||
    Number.isNaN(Date.parse(instant))
  ) {
    throw new Error("Clock mock cần timestamp hợp lệ có múi giờ.");
  }
  return { now: () => instant };
}

export interface PageResult<Row> {
  items: readonly Row[];
  page: number;
  pageSize: number;
  totalItems: number;
}

export interface CommandIdentity<Payload> {
  idempotencyKey: string;
  payload: Payload;
}

export type CommandOutcome<Snapshot> =
  | { status: "confirmed"; snapshot: Snapshot }
  | { status: "rejected"; code: string; message: string }
  | { status: "pending"; operationId?: string }
  | { status: "unknown"; operationId?: string };
