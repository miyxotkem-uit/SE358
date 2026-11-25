import type {
  Clock,
  CommandIdentity,
  CommandOutcome,
} from "../../../../contracts/ports.ts";
import {
  Hm4Error,
  type Availability,
  type Hm4Command,
  type Hm4Result,
  type Hm4Service,
  type Hm4Snapshot,
} from "../contracts.ts";
import { validateShift } from "../validation.ts";
import {
  createFixtures,
  HM4_DEMO_NOW,
  type CampaignRecord,
  type DemoData,
} from "./fixtures.ts";

export interface DemoAccess {
  principalKey: string;
  state: "ready" | "forbidden" | "expired";
  campaignIds: readonly string[];
  readOnly?: boolean;
}
export type DemoFault =
  | "reject"
  | "unknown-before"
  | "unknown-after"
  | "pending"
  | "cancel-race"
  | "edit-race";
export interface SyncCampaignInput {
  id: string;
  code: string;
  title: string;
  description: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  status: CampaignRecord["status"];
  version: number;
  activities?: readonly { id: string; name: string }[];
}
export const HM4_DEMO_CLOCKS: Record<string, string> = {
  baseline: HM4_DEMO_NOW,
  edit72: "2027-07-02T07:00:00+07:00",
  edit24: "2027-07-04T07:00:00+07:00",
  cancel72: "2027-07-03T07:00:00+07:00",
  cancel48: "2027-07-04T07:00:00+07:00",
  cancel24: "2027-07-05T07:00:00+07:00",
  ongoing: "2027-07-06T09:00:00+07:00",
  ended: "2027-07-06T12:00:00+07:00",
  "race-edit": "2027-07-03T06:59:00+07:00",
  "race-cancel": "2027-07-04T06:59:00+07:00",
};
const HOUR = 3600_000;
const allowed = (
  condition: boolean,
  reason: string,
  deadlineAt?: string,
): Availability => ({
  allowed: condition,
  reason: condition ? undefined : reason,
  deadlineAt,
});

/** Adapter mô phỏng tường minh, nhận Clock/access. Không gọi API/DB hoặc cấp quyền thật. */
export function createHm4Demo({
  clock,
  getAccess,
  data: initial,
  delay = 350,
  advanceClock,
  onMutate,
}: {
  clock: Clock;
  getAccess: () => DemoAccess;
  data?: DemoData;
  delay?: number;
  advanceClock?: (instant: string) => void;
  onMutate?: (snapshot: Hm4Snapshot) => void;
}) {
  let data = structuredClone(initial ?? createFixtures());
  let fault: DemoFault | undefined;
  let failRead = false;
  const receipts = new Map<
    string,
    {
      principal: string;
      identity: CommandIdentity<Hm4Command>;
      outcome: CommandOutcome<Hm4Result>;
    }
  >();
  const wait = () => new Promise<void>((resolve) => setTimeout(resolve, delay));
  function authorize(campaignId: string, write = false) {
    const access = getAccess();
    if (access.state !== "ready")
      throw new Hm4Error(
        access.state === "expired" ? "UNAUTHENTICATED" : "FORBIDDEN",
        access.state === "expired"
          ? "Phiên làm việc đã hết hạn."
          : "Bạn chưa được cấp quyền quản lý chiến dịch này.",
      );
    if (!access.campaignIds.includes(campaignId) || (write && access.readOnly))
      throw new Hm4Error("FORBIDDEN", "Thao tác ngoài phạm vi quyền hiện tại.");
    return access;
  }
  function project(campaignId: string): Hm4Snapshot {
    const access = authorize(campaignId);
    const record = data.campaigns.find((row) => row.id === campaignId);
    if (!record) throw new Hm4Error("NOT_FOUND", "Không tìm thấy chiến dịch.");
    const now = Date.parse(clock.now());
    const editable = !access.readOnly;
    const { campaignStartInstant, ...campaign } = record;
    const editDeadline = new Date(
      Date.parse(campaignStartInstant) - 48 * HOUR,
    ).toISOString();
    const shifts = data.shifts
      .filter((row) => row.campaignId === campaignId)
      .map((row) => {
        const count = data.registrations.filter(
          (item) => item.shiftId === row.id && item.status === "CONFIRMED",
        ).length;
        const status =
          row.status === "SCHEDULED" && Date.parse(row.endsAt) <= now
            ? ("COMPLETED" as const)
            : row.status;
        const deadlineAt = new Date(
          Date.parse(row.startsAt) - 48 * HOUR,
        ).toISOString();
        return {
          ...row,
          status,
          registeredCount: count,
          actions: {
            edit: allowed(
              editable && status === "SCHEDULED",
              access.readOnly
                ? "Bạn chỉ có quyền xem."
                : "Ca đã hủy hoặc kết thúc, không thể sửa.",
            ),
            cancel: allowed(
              editable &&
                status === "SCHEDULED" &&
                now <= Date.parse(deadlineAt),
              access.readOnly
                ? "Bạn chỉ có quyền xem."
                : status !== "SCHEDULED"
                  ? "Ca đã hủy hoặc kết thúc."
                  : "Không đủ 48 giờ trước bắt đầu ca; giữ nguyên ca và đăng ký.",
              deadlineAt,
            ),
          },
        };
      });
    const checks = [
      {
        id: "identity",
        label: "Tên và mã chiến dịch đầy đủ",
        passed: !!campaign.title.trim() && !!campaign.code.trim(),
      },
      {
        id: "content",
        label: "Mô tả và địa điểm đầy đủ",
        passed: !!campaign.description?.trim() && !!campaign.location?.trim(),
      },
      {
        id: "dates",
        label: "Khoảng ngày hợp lệ",
        passed:
          !!campaign.startDate &&
          !!campaign.endDate &&
          campaign.startDate <= campaign.endDate,
      },
      {
        id: "shifts",
        label: "Có ít nhất 1 ca hợp lệ",
        passed: shifts.some(
          (row) =>
            row.status === "SCHEDULED" &&
            Date.parse(row.startsAt) > now &&
            Object.keys(validateShift(row, campaign, row.registeredCount))
              .length === 0,
        ),
      },
    ];
    return {
      campaign: {
        ...campaign,
        scheduleEdit: allowed(
          editable && now <= Date.parse(editDeadline),
          access.readOnly
            ? "Bạn chỉ có quyền xem."
            : "Ngày/giờ/địa điểm bị khóa vì còn dưới 48 giờ trước bắt đầu chiến dịch.",
          editDeadline,
        ),
        publicationChecks: checks,
        actions: {
          createShift: allowed(
            editable && campaign.status !== "CLOSED",
            access.readOnly
              ? "Bạn chỉ có quyền xem."
              : "Chiến dịch đã đóng nhận đăng ký.",
          ),
          publish: allowed(
            editable &&
              campaign.status === "DRAFT" &&
              checks.every((item) => item.passed),
            access.readOnly
              ? "Bạn chỉ có quyền xem."
              : campaign.status !== "DRAFT"
                ? "Chỉ công bố chiến dịch đang ở trạng thái Nháp."
                : "Bổ sung các điều kiện còn thiếu trước khi công bố.",
          ),
          close: allowed(
            editable && campaign.status === "PUBLISHED",
            access.readOnly
              ? "Bạn chỉ có quyền xem."
              : "Chỉ đóng nhận đăng ký của chiến dịch đã công bố.",
          ),
        },
      },
      shifts,
      serverTime: clock.now(),
      revision: data.revision,
    };
  }
  function requireAllowed(action: Availability) {
    if (!action.allowed)
      throw new Hm4Error(
        "NOT_ALLOWED",
        action.reason ?? "Thao tác không còn được phép.",
      );
  }
  function apply(command: Hm4Command): Hm4Result {
    authorize(command.campaignId, true);
    const before = project(command.campaignId);
    if (before.campaign.version !== command.expectedCampaignVersion)
      throw new Hm4Error(
        "STALE",
        "Chiến dịch đã thay đổi. Tải trạng thái mới trước khi xác nhận lại.",
      );
    // Mọi kiểm tra trước khi thay data; hủy ca/đăng ký được thay cùng một snapshot demo.
    const next = structuredClone(data);
    const campaign = next.campaigns.find(
      (row) => row.id === command.campaignId,
    )!;
    let notice: string;
    let savedShiftId: string | undefined;
    let affectedRegistrations: number | undefined;
    if (command.kind === "save-shift") {
      const current = command.shiftId
        ? before.shifts.find((row) => row.id === command.shiftId)
        : undefined;
      if (command.shiftId && !current)
        throw new Hm4Error("NOT_FOUND", "Không tìm thấy ca trong chiến dịch.");
      if (current) {
        if (current.version !== command.expectedVersion)
          throw new Hm4Error(
            "STALE",
            "Ca đã được cập nhật ở nơi khác. Dữ liệu đang nhập được giữ nguyên.",
          );
        requireAllowed(current.actions.edit);
        if (
          !before.campaign.scheduleEdit.allowed &&
          ["startsAt", "endsAt", "location"].some(
            (field) =>
              current[field as "startsAt" | "endsAt" | "location"] !==
              command.input[field as "startsAt" | "endsAt" | "location"],
          )
        )
          throw new Hm4Error(
            "SCHEDULE_LOCKED",
            before.campaign.scheduleEdit.reason ??
              "Thời gian/địa điểm đã bị khóa.",
          );
      } else requireAllowed(before.campaign.actions.createShift);
      if (
        command.activityId &&
        !campaign.activities.some((row) => row.id === command.activityId)
      )
        throw new Hm4Error("NOT_FOUND", "Hoạt động không thuộc chiến dịch.");
      const fields = validateShift(
        command.input,
        campaign,
        current?.registeredCount ?? 0,
      );
      if (Object.keys(fields).length)
        throw new Hm4Error(
          "VALIDATION",
          "Kiểm tra lại thông tin ca; chưa có thay đổi được lưu.",
          fields,
        );
      const input = command.input;
      // Whitelist đầu vào; không nhận status/count/quyền từ phía form.
      const safe = {
        name: input.name.trim(),
        location: input.location.trim(),
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        registrationOpensAt: input.registrationOpensAt,
        registrationClosesAt: input.registrationClosesAt,
        transferCancelDeadline: input.transferCancelDeadline,
        capacity: input.capacity,
      };
      savedShiftId = current?.id ?? `hm4-${crypto.randomUUID()}`;
      if (current)
        Object.assign(
          next.shifts.find((row) => row.id === current.id)!,
          safe,
          { activityId: command.activityId, version: current.version + 1 },
        );
      else
        next.shifts.push({
          ...safe,
          id: savedShiftId,
          campaignId: campaign.id,
          activityId: command.activityId,
          status: "SCHEDULED",
          cancellationReason: null,
          version: 1,
        });
      notice = current
        ? "Đã lưu thay đổi ca. Trạng thái chiến dịch được giữ nguyên."
        : "Đã tạo ca tình nguyện. Chiến dịch chưa được tự động công bố.";
    } else if (command.kind === "cancel") {
      const current = before.shifts.find(
        (row) =>
          row.id === command.shiftId && row.activityId === command.activityId,
      );
      if (!current)
        throw new Hm4Error(
          "NOT_FOUND",
          "Không tìm thấy ca trong hoạt động / chiến dịch này.",
        );
      if (current.version !== command.expectedVersion)
        throw new Hm4Error(
          "STALE",
          "Ca đã thay đổi. Rà soát số người bị ảnh hưởng trước khi xác nhận lại.",
        );
      requireAllowed(current.actions.cancel);
      if (!command.reason.trim())
        throw new Hm4Error("VALIDATION", "Nhập lý do hủy ca.", {
          reason: "Nhập lý do hủy ca.",
        });
      affectedRegistrations = current.registeredCount;
      Object.assign(
        next.shifts.find((row) => row.id === current.id)!,
        {
          status: "CANCELLED",
          cancellationReason: command.reason.trim(),
          version: current.version + 1,
        },
      );
      for (const row of next.registrations)
        if (row.shiftId === current.id && row.status === "CONFIRMED")
          row.status = "CANCELLED";
      notice = `Ca đã được hủy. Hệ thống mô phỏng xác nhận cập nhật ${affectedRegistrations} đăng ký hiệu lực của ca; các ca khác được giữ nguyên.`;
    } else {
      requireAllowed(before.campaign.actions[command.kind]);
      campaign.status = command.kind === "publish" ? "PUBLISHED" : "CLOSED";
      campaign.version += 1;
      notice =
        command.kind === "publish"
          ? "Đã công bố chiến dịch."
          : "Đã đóng nhận đăng ký. Các ca, đăng ký hiện có và dữ liệu quản lý được giữ nguyên.";
    }
    next.revision += 1;
    data = next;
    const snapshot = project(campaign.id);
    onMutate?.(structuredClone(snapshot));
    return {
      snapshot,
      notice,
      savedShiftId,
      affectedRegistrations,
    };
  }
  const service: Hm4Service = {
    async load(campaignId, signal) {
      await wait();
      if (signal.aborted) throw new DOMException("Đã hủy tải", "AbortError");
      authorize(campaignId);
      if (failRead) {
        failRead = false;
        throw new Hm4Error(
          "NETWORK",
          "Kết nối mô phỏng gián đoạn; bộ lọc được giữ nguyên.",
        );
      }
      return structuredClone(project(campaignId));
    },
    async execute(identity) {
      identity = structuredClone(identity);
      const principal = authorize(
        identity.payload.campaignId,
        true,
      ).principalKey;
      await wait();
      if (getAccess().principalKey !== principal)
        throw new Hm4Error("FORBIDDEN", "Bối cảnh quyền đã thay đổi.");
      authorize(identity.payload.campaignId, true);
      const existing = receipts.get(identity.idempotencyKey);
      if (existing) {
        if (existing.principal !== principal)
          throw new Hm4Error(
            "FORBIDDEN",
            "Không được đọc kết quả của phiên khác.",
          );
        if (
          JSON.stringify(existing.identity.payload) !==
          JSON.stringify(identity.payload)
        )
          return {
            status: "rejected",
            code: "KEY_REUSE",
            message: "Key đã dùng cho dữ liệu khác; không gửi lại.",
          };
        return structuredClone(existing.outcome);
      }
      const selected = fault;
      fault = undefined;
      let outcome: CommandOutcome<Hm4Result>;
      if (selected === "unknown-before")
        outcome = {
          status: "rejected",
          code: "NOT_APPLIED",
          message: "Thao tác chưa được thực hiện; dữ liệu được giữ nguyên.",
        };
      else if (selected === "reject")
        outcome = {
          status: "rejected",
          code: "REJECTED",
          message:
            "Yêu cầu bị từ chối trong kịch bản mô phỏng; chưa thay đổi dữ liệu.",
        };
      else {
        if (selected === "cancel-race")
          advanceClock?.("2027-07-04T07:01:00+07:00");
        if (selected === "edit-race")
          advanceClock?.("2027-07-03T07:01:00+07:00");
        outcome = { status: "confirmed", snapshot: apply(identity.payload) };
      }
      receipts.set(identity.idempotencyKey, { principal, identity, outcome });
      return selected === "unknown-before" || selected === "unknown-after"
        ? { status: "unknown" }
        : selected === "pending"
          ? { status: "pending", operationId: identity.idempotencyKey }
          : structuredClone(outcome);
    },
    async check(key) {
      const principal = getAccess().principalKey;
      await wait();
      const receipt = receipts.get(key);
      if (!receipt)
        throw new Hm4Error(
          "NOT_FOUND",
          "Chưa tìm thấy kết quả. Không gửi lại khi chưa đối soát được.",
        );
      authorize(receipt.identity.payload.campaignId);
      if (
        receipt.principal !== principal ||
        getAccess().principalKey !== principal
      )
        throw new Hm4Error(
          "FORBIDDEN",
          "Không được đọc kết quả của phiên khác.",
        );
      return structuredClone(receipt.outcome);
    },
  };
  return {
    service,
    inspect: () => structuredClone(data),
    control: {
      nextCommand(value: DemoFault) {
        fault = value;
      },
      failNextRead() {
        failRead = true;
      },
      conflict(campaignId: string, shiftId?: string) {
        const row = shiftId
          ? data.shifts.find(
              (item) => item.campaignId === campaignId && item.id === shiftId,
            )
          : data.campaigns.find((item) => item.id === campaignId);
        if (row) {
          row.version += 1;
          data.revision += 1;
        }
      },
      syncCampaign(
        record: SyncCampaignInput,
        options?: { bumpRevision?: boolean },
      ) {
        const existing = data.campaigns.find((item) => item.id === record.id);
        const byId = new Map<string, { id: string; name: string }>();
        for (const act of existing?.activities ?? []) {
          byId.set(act.id, { id: act.id, name: act.name });
        }
        for (const act of record.activities ?? []) {
          byId.set(act.id, { id: act.id, name: act.name });
        }
        const activities = [...byId.values()];
        const campaignStartInstant = record.startDate
          ? `${record.startDate}T07:00:00+07:00`
          : (existing?.campaignStartInstant ?? "2099-01-01T07:00:00+07:00");
        if (existing) {
          Object.assign(existing, {
            code: record.code,
            title: record.title,
            description: record.description,
            location: record.location,
            startDate: record.startDate,
            endDate: record.endDate,
            status: record.status,
            version: record.version,
            campaignStartInstant,
            activities,
          });
        } else {
          data.campaigns.push({
            id: record.id,
            code: record.code,
            title: record.title,
            description: record.description,
            location: record.location,
            startDate: record.startDate,
            endDate: record.endDate,
            status: record.status,
            version: record.version,
            campaignStartInstant,
            activities,
          });
        }
        if (options?.bumpRevision) data.revision += 1;
      },
    },
  };
}

export function createHm4DemoController(options?: {
  onMutate?: (snapshot: Hm4Snapshot) => void;
  initialCampaignIds?: readonly string[];
}) {
  let instant = HM4_DEMO_NOW;
  let context = "coordinator";
  let timeContext = "baseline";
  const campaignIds = new Set<string>(
    options?.initialCampaignIds ?? ["can-gio", "tra-vinh", "thieu-noi-dung"],
  );
  const getAccess = (): DemoAccess => ({
    principalKey: `hm4-${context}-${timeContext}`,
    state:
      context === "expired"
        ? "expired"
        : context === "forbidden"
          ? "forbidden"
          : "ready",
    campaignIds: context === "scoped" ? ["tra-vinh"] : [...campaignIds],
    readOnly: context === "readonly",
  });
  const demo = createHm4Demo({
    clock: { now: () => instant },
    getAccess,
    advanceClock: (value) => {
      instant = value;
    },
    onMutate: options?.onMutate,
  });
  return {
    ...demo,
    setScenario(value: string) {
      context = value;
    },
    setClock(value: string) {
      timeContext = value;
      instant = HM4_DEMO_CLOCKS[value] ?? HM4_DEMO_NOW;
    },
    grantCampaign(id: string) {
      campaignIds.add(id);
    },
    now: () => instant,
  };
}

export type Hm4DemoController = ReturnType<typeof createHm4DemoController>;
