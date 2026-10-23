/** Contract FE; Auth provider và BE cần xác nhận trước tích hợp thật. */
export type GlobalRole = "VOLUNTEER" | "COORDINATOR" | "PRIMARY_COORDINATOR";

export interface ProfileDTO {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: GlobalRole;
  status: "ACTIVE" | "INACTIVE";
}

export type SessionSnapshot =
  | { status: "guest" | "expired" | "inactive" | "forbidden" }
  | { status: "active"; profile: ProfileDTO; expiresAt: string };

export type SessionState =
  | SessionSnapshot
  | { status: "checking" }
  | { status: "error"; message: string };

export interface Credentials {
  email: string;
  password: string;
}

/** Không nhận role/status/userId; xác nhận mật khẩu chỉ thuộc form. */
export interface SignUpInput extends Credentials {
  fullName: string;
}

export interface MailReceipt {
  retryAt: string;
  verified?: boolean;
}

export type CallbackCredential =
  | {
      code: string;
      state?: string;
      accessToken?: never;
      refreshToken?: never;
      tokenHash?: never;
      type?: never;
    }
  | {
      code?: never;
      state?: never;
      accessToken: string;
      refreshToken: string;
      tokenHash?: never;
      type?: string;
    }
  | {
      code?: never;
      state?: never;
      accessToken?: never;
      refreshToken?: never;
      tokenHash: string;
      type: "email";
    };

export type CallbackResult = { kind: "verified" | "recovery" };

export interface AuthPort {
  readonly mode: "mock" | "provider";
  restore(): Promise<SessionSnapshot>;
  login(input: Credentials): Promise<SessionSnapshot>;
  register(input: SignUpInput): Promise<MailReceipt>;
  resendVerification(email: string): Promise<MailReceipt>;
  verificationStatus(email: string): Promise<boolean>;
  completeCallback(input: CallbackCredential): Promise<CallbackResult>;
  requestRecovery(email: string): Promise<MailReceipt>;
  canResetPassword(): Promise<boolean>;
  resetPassword(password: string): Promise<void>;
  logout(): Promise<void>;
  /** Phiên bị thu hồi, thay đổi ở tab khác hoặc hết hạn. */
  subscribe?(listener: () => void): () => void;
}

export type AuthErrorCode =
  | "INVALID_CREDENTIALS"
  | "EMAIL_UNVERIFIED"
  | "EMAIL_TAKEN"
  | "INVALID_INPUT"
  | "LINK_INVALID"
  | "LINK_EXPIRED"
  | "CALLBACK_SESSION_UNAVAILABLE"
  | "RATE_LIMITED"
  | "NETWORK"
  | "UNKNOWN"
  | "UNCONFIGURED";

export class AuthError extends Error {
  code: AuthErrorCode;
  constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.name = "AuthError";
    this.code = code;
  }
}

export function authMessage(error: unknown): string {
  return error instanceof AuthError
    ? error.message
    : "Chưa kết nối được dịch vụ tài khoản. Vui lòng thử lại.";
}

export const normalizeEmail = (email: string) => email.trim().toLowerCase();
export const validEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
/** Chính sách DEMO theo Figma; provider thật là nguồn chính sách sau tích hợp. */
export const validDemoPassword = (password: string) =>
  password.length >= 8 && /[a-zA-Z]/.test(password) && /\d/.test(password);
