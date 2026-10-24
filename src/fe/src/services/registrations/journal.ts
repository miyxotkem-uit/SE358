import {
  RegistrationError,
  type RegistrationCommand,
  type RegistrationShiftDTO,
} from "./contracts.ts";
import { decodeRegistrationShift } from "./decode.ts";

export interface RegistrationJournalEntry {
  command: RegistrationCommand;
  before: RegistrationShiftDTO;
}
export interface RegistrationJournal {
  read: (accountId: string) => RegistrationJournalEntry | null;
  write: (accountId: string, value: RegistrationJournalEntry) => void;
  clear: (accountId: string) => void;
}
export function createRegistrationJournal(
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">,
): RegistrationJournal {
  const key = (id: string) => `mhx.hm6.operation.${id}`;
  return {
    read(accountId) {
      try {
        const raw = storage.getItem(key(accountId));
        if (!raw) return null;
        const value = JSON.parse(raw) as RegistrationJournalEntry;
        const before = decodeRegistrationShift(value.before);
        if (
          !value.command?.idempotencyKey ||
          typeof value.command.idempotencyKey !== "string" ||
          value.command.payload.campaignId !== before.campaignId ||
          value.command.payload.shiftId !== before.id
        )
          throw new Error();
        return {
          command: {
            idempotencyKey: value.command.idempotencyKey,
            payload: { campaignId: before.campaignId, shiftId: before.id },
          },
          before,
        };
      } catch {
        throw new RegistrationError(
          "JOURNAL",
          "Không đọc được yêu cầu đăng ký trước đó. Chưa gửi yêu cầu mới; cần khôi phục bộ nhớ phiên hoặc đối soát với hỗ trợ kỹ thuật.",
        );
      }
    },
    write(accountId, value) {
      storage.setItem(key(accountId), JSON.stringify(value));
    },
    clear(accountId) {
      storage.removeItem(key(accountId));
    },
  };
}
export const browserRegistrationJournal = createRegistrationJournal({
  getItem: (key) => sessionStorage.getItem(key),
  setItem: (key, value) => sessionStorage.setItem(key, value),
  removeItem: (key) => sessionStorage.removeItem(key),
});
