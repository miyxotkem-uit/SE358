/** Chỉ dữ liệu hiển thị; không thay contract Auth hoặc quyền server. */
export type HeaderSession =
  | { status: "guest" }
  | { status: "checking" }
  | { status: "error" }
  | { status: "inactive" }
  | { status: "expired" }
  | { status: "forbidden" }
  | { status: "active"; displayName: string; roleLabel?: string };

export const guestHeaderSession: HeaderSession = { status: "guest" };

/** View props do B cấp; không phải role/capability contract hoặc quyền server. */
export interface CoordinatorHeaderSession {
  displayName: string;
  description?: string;
}

export interface CoordinatorNavigationItem {
  id: string;
  label: string;
  to: string;
  active: boolean;
}

export interface HeaderNavigationItem {
  id: string;
  label: string;
  to: string;
  end?: boolean;
  active?: boolean;
}
