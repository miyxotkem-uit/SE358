import type { CampaignSearch } from "./contracts.ts";

export const defaultSearch: CampaignSearch = {
  q: "",
  from: "",
  to: "",
  availableOnly: false,
  sort: "start-asc",
  page: 1,
};
export const homeSearchDefaults: CampaignSearch = {
  ...defaultSearch,
  from: "2027-06-01",
  to: "2027-07-31",
};
export function isDate(value: string) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}
export function validateSearch(query: CampaignSearch) {
  const errors: Record<string, string> = {};
  for (const key of ["from", "to"] as const)
    if (query[key] && !isDate(query[key])) errors[key] = "Nhập ngày hợp lệ.";
  if (query.from && query.to && query.from > query.to)
    errors.to = "Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.";
  return errors;
}
export function readSearch(
  params: URLSearchParams,
  home = false,
): CampaignSearch {
  const fallback =
    home && !["q", "from", "to", "available"].some((key) => params.has(key))
      ? homeSearchDefaults
      : defaultSearch;
  const page = Number(params.get("page") ?? 1);
  return {
    q: params.get("q") ?? fallback.q,
    from: params.get("from") ?? fallback.from,
    to: params.get("to") ?? fallback.to,
    availableOnly: params.get("available") === "true",
    sort: params.get("sort") === "start-desc" ? "start-desc" : "start-asc",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}
export function searchParams(query: CampaignSearch) {
  const params = new URLSearchParams();
  if (query.q.trim()) params.set("q", query.q.trim());
  // Giữ ngày rỗng để Back về Trang chủ không tự áp lại ngày mặc định.
  params.set("from", query.from);
  params.set("to", query.to);
  if (query.availableOnly) params.set("available", "true");
  if (query.sort === "start-desc") params.set("sort", query.sort);
  if (query.page > 1) params.set("page", String(query.page));
  return params;
}
export const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
