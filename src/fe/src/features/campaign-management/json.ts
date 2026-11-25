/** Kiểm phản hồi JSON tại biên tin cậy (BE → FE), dùng chung cho các http-service vận hành. */
export type Json = Record<string, unknown>;

export const object = (value: unknown): Json => {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Phản hồi không phải object.");
  return value as Json;
};

export const text = (row: Json, key: string): string => {
  const value = row[key];
  if (typeof value !== "string") throw new Error(`Thiếu trường ${key}.`);
  return value;
};

/** Mốc thời gian ISO; chuỗi không parse được sẽ làm mọi so sánh giờ ra NaN nên bị từ chối. */
export const instant = (row: Json, key: string): string => {
  const value = text(row, key);
  if (Number.isNaN(Date.parse(value)))
    throw new Error(`Trường ${key} không phải thời điểm hợp lệ.`);
  return value;
};

export const oneOf = <T extends string>(
  value: string,
  allowed: readonly T[],
): T => {
  if (!allowed.includes(value as T)) throw new Error(`Giá trị ${value} lạ.`);
  return value as T;
};
