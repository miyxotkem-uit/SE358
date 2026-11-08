import { createContext, useContext } from "react";
import type {
  RegistrationReceipt,
  RegistrationService,
  RegistrationSession,
} from "@/services/registrations/contracts";
import type { RegistrationJournal } from "@/services/registrations/journal";

export interface RegistrationContextValue {
  session: RegistrationSession;
  service: RegistrationService;
  journal: RegistrationJournal;
  onLogout: () => void;
  onConfirmed?: (receipt: RegistrationReceipt) => void | Promise<void>;
}
export const RegistrationContext =
  createContext<RegistrationContextValue | null>(null);
export function useRegistrationContext() {
  const value = useContext(RegistrationContext);
  if (!value) throw new Error("Cần RegistrationProvider.");
  return value;
}
