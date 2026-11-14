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
  // Không đặt key theo phiên ở đây: Provider bọc cả cây route, đổi key sẽ gỡ mọi trang
  // (form đăng nhập mất dữ liệu và thông báo lỗi). Trang đăng ký tự key theo danh tính.
  return (
    <RegistrationContext.Provider value={{ ...value, journal }}>
      {children}
    </RegistrationContext.Provider>
  );
}
