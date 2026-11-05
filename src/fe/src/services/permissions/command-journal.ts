import type { CommandIdentity } from "../../contracts/ports.ts";
import type { PermissionCommand } from "./contracts.ts";

export interface PermissionJournalEntry {
  command: CommandIdentity<PermissionCommand>;
  phase: "unknown" | "pending";
}
const key = (accountId: string) => `mhx.hm2.operation.${accountId}`;
/** Chỉ lưu key/payload cần đối soát, không token, mật khẩu hoặc tên/email. */
export function createPermissionJournal(
  storage: Pick<Storage, "getItem" | "setItem" | "removeItem">,
) {
  return {
    read(accountId: string): PermissionJournalEntry | null {
      const raw = storage.getItem(key(accountId));
      if (!raw) return null;
      try {
        const value = JSON.parse(raw) as PermissionJournalEntry;
        const command = value.command;
        if (
          !["unknown", "pending"].includes(value.phase) ||
          !command?.idempotencyKey ||
          !command.payload ||
          !["change-role", "change-status", "assign", "revoke"].includes(
            command.payload.type,
          ) ||
          typeof command.payload.expectedRevision !== "string"
        )
          return null;
        return value;
      } catch {
        return null;
      }
    },
    write(accountId: string, entry: PermissionJournalEntry) {
      storage.setItem(key(accountId), JSON.stringify(entry));
    },
    clear(accountId: string) {
      storage.removeItem(key(accountId));
    },
  };
}

export const permissionJournal = createPermissionJournal({
  getItem: (item) => {
    try {
      return window.sessionStorage.getItem(item);
    } catch {
      return null;
    }
  },
  setItem: (item, value) => window.sessionStorage.setItem(item, value),
  removeItem: (item) => window.sessionStorage.removeItem(item),
});
