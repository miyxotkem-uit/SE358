import type { ReactNode } from "react";
import { browserRegistrationJournal } from "@/services/registrations/journal";
import {
  RegistrationContext,
  type RegistrationContextValue,
} from "./registration-context";

/** HM1 inject session, C inject nguồn snapshot; không giữ Auth store riêng. */
export function RegistrationProvider({
  children,
  journal = browserRegistrationJournal,
  ...value
}: Omit<RegistrationContextValue, "journal"> & {
  journal?: RegistrationContextValue["journal"];
  children: ReactNode;
}) {
  const identity =
    value.session.status === "active"
      ? value.session.account.id
      : value.session.status;
  return (
    <RegistrationContext.Provider key={identity} value={{ ...value, journal }}>
      {children}
    </RegistrationContext.Provider>
  );
}
