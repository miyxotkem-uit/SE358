import type { CommandIdentity, CommandOutcome } from "@/contracts/ports";

/** Projection/operation riêng HM4 để inject adapter; chưa phải DTO wire đã chốt với BE. */
export interface Availability {
  allowed: boolean;
  reason?: string;
  deadlineAt?: string;
}
export interface CampaignContext {
  id: string;
  code: string;
  title: string;
  description: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
  version: number;
  activities: readonly { id: string; name: string }[];
  scheduleEdit: Availability;
  actions: {
    createShift: Availability;
    publish: Availability;
    close: Availability;
  };
  publicationChecks: readonly { id: string; label: string; passed: boolean }[];
}
export interface ShiftInput {
  name: string;
  location: string;
  startsAt: string;
  endsAt: string;
  registrationOpensAt: string;
  registrationClosesAt: string;
  transferCancelDeadline: string;
  capacity: number;
}
export interface ManagedShift extends ShiftInput {
  id: string;
  campaignId: string;
  activityId: string | null;
  version: number;
  registeredCount: number;
  status: "SCHEDULED" | "CANCELLED" | "COMPLETED";
  cancellationReason: string | null;
  actions: { edit: Availability; cancel: Availability };
}
export interface Hm4Snapshot {
  campaign: CampaignContext;
  shifts: readonly ManagedShift[];
  serverTime: string;
  revision: number;
}
export type Hm4Command =
  | {
      kind: "save-shift";
      campaignId: string;
      expectedCampaignVersion: number;
      activityId: string | null;
      shiftId?: string;
      expectedVersion?: number;
      input: ShiftInput;
    }
  | {
      kind: "publish" | "close";
      campaignId: string;
      expectedCampaignVersion: number;
    }
  | {
      kind: "cancel";
      campaignId: string;
      expectedCampaignVersion: number;
      shiftId: string;
      activityId: string | null;
      expectedVersion: number;
      reason: string;
    };
export interface Hm4Result {
  snapshot: Hm4Snapshot;
  notice: string;
  savedShiftId?: string;
  affectedRegistrations?: number;
}
export interface Hm4Service {
  load: (campaignId: string, signal: AbortSignal) => Promise<Hm4Snapshot>;
  execute: (
    command: CommandIdentity<Hm4Command>,
  ) => Promise<CommandOutcome<Hm4Result>>;
  check: (idempotencyKey: string) => Promise<CommandOutcome<Hm4Result>>;
}
export interface Hm4Dependencies {
  service: Hm4Service;
  access: {
    principalKey: string;
    state: "ready" | "checking" | "forbidden" | "expired";
  };
  /** Chỉ bật khi màn HM3 thực sự đã được ghép; không giả đã tích hợp. */
  hm3Available?: boolean;
}
export class Hm4Error extends Error {
  code: string;
  fields: Record<string, string>;
  constructor(
    code: string,
    message: string,
    fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "Hm4Error";
    this.code = code;
    this.fields = fields;
  }
}
