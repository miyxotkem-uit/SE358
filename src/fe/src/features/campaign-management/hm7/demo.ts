import { ApiError } from "../../../services/http/client.ts";
import type {
  CampaignScope,
  Hm7Service,
  RegistrationRow,
} from "./contracts.ts";

/** Dữ liệu tổng hợp chỉ cho dev (VITE_USE_MOCK); không phải dữ liệu thật hay hợp đồng đã chốt với BE. */
const DEMO_LIMIT = 200;
const scopes: CampaignScope[] = [
  {
    id: "can-gio",
    code: "CG-2027",
    title: "Phủ xanh rừng ngập mặn Cần Giờ",
    shifts: [
      {
        id: "cg-sang",
        name: "Ca sáng trồng cây",
        startTime: "2027-07-06T07:00:00+07:00",
      },
      {
        id: "cg-chieu",
        name: "Ca chiều thu gom rác",
        startTime: "2027-07-06T13:30:00+07:00",
      },
    ],
  },
  {
    id: "tra-vinh",
    code: "TV-2027",
    title: "Lớp học hè Trà Vinh",
    shifts: [
      {
        id: "tv-lop",
        name: "Lớp tiếng Anh",
        startTime: "2027-07-10T08:00:00+07:00",
      },
    ],
  },
];

function rows(): RegistrationRow[] {
  const make = (
    i: number,
    shiftId: string,
    shiftName: string,
    start: string,
    end: string,
    name: string,
    status: RegistrationRow["status"] = "CONFIRMED",
  ): RegistrationRow => ({
    registrationId: `reg-${shiftId}-${i}`,
    shiftId,
    shiftName,
    shiftStartTime: start,
    shiftEndTime: end,
    volunteerName: name,
    email: `tnv${i}.${shiftId}@example.com`,
    phone: i % 3 === 0 ? null : `09${String(10000000 + i).slice(-8)}`,
    status,
    registeredAt: "2027-06-20T09:00:00+07:00",
  });
  const morning = [
    make(
      1,
      "cg-sang",
      "Ca sáng trồng cây",
      "2027-07-06T07:00:00+07:00",
      "2027-07-06T11:00:00+07:00",
      "Nguyễn An",
    ),
    // AC05: tên bắt đầu bằng ký tự công thức phải xuất ra dạng văn bản.
    make(
      2,
      "cg-sang",
      "Ca sáng trồng cây",
      "2027-07-06T07:00:00+07:00",
      "2027-07-06T11:00:00+07:00",
      '=HYPERLINK("http://x")',
    ),
    make(
      3,
      "cg-sang",
      "Ca sáng trồng cây",
      "2027-07-06T07:00:00+07:00",
      "2027-07-06T11:00:00+07:00",
      "@Trần Bình",
      "CANCELLED",
    ),
  ];
  const afternoon = Array.from({ length: DEMO_LIMIT + 5 }, (_, i) =>
    make(
      i + 10,
      "cg-chieu",
      "Ca chiều thu gom rác",
      "2027-07-06T13:30:00+07:00",
      "2027-07-06T17:00:00+07:00",
      `TNV ${i + 1}`,
    ),
  );
  return [...morning, ...afternoon];
}

const wait = (signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 150);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new ApiError("aborted", "Yêu cầu đã dừng."));
    });
  });

export function createHm7Demo(
  now = () => new Date().toISOString(),
): Hm7Service {
  const data = rows();
  const find = (campaignId: string) => {
    const scope = scopes.find((row) => row.id === campaignId);
    if (!scope)
      throw new ApiError(
        "http",
        "Không tìm thấy chiến dịch.",
        404,
        "NOT_FOUND",
      );
    return scope;
  };
  return {
    async scope(campaignId, signal) {
      await wait(signal);
      return find(campaignId);
    },
    async list(campaignId, shiftId, signal) {
      await wait(signal);
      const scope = find(campaignId);
      if (shiftId && !scope.shifts.some((row) => row.id === shiftId))
        throw new ApiError(
          "http",
          "Ca không thuộc chiến dịch.",
          404,
          "NOT_FOUND",
        );
      const ids = new Set(scope.shifts.map((row) => row.id));
      const items = data.filter(
        (row) => ids.has(row.shiftId) && (!shiftId || row.shiftId === shiftId),
      );
      if (items.length > DEMO_LIMIT)
        throw new ApiError(
          "http",
          "Vượt giới hạn xuất.",
          409,
          "EXPORT_LIMIT_EXCEEDED",
          {
            serverMessage: `Phạm vi có ${items.length} đăng ký, vượt giới hạn ${DEMO_LIMIT}.`,
            details: { total: items.length, limit: DEMO_LIMIT },
          },
        );
      return {
        campaignId,
        shiftId,
        dataAsOf: now(),
        total: items.length,
        limit: DEMO_LIMIT,
        items,
      };
    },
  };
}
