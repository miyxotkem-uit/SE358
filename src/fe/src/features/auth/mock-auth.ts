import {
  AuthError,
  normalizeEmail,
  validEmail,
  validDemoPassword,
  type AuthPort,
  type GlobalRole,
  type ProfileDTO,
  type SignUpInput,
} from "./contracts.ts";

export const MOCK_PASSWORD = "DemoNo2!2026";
export const MOCK_ACCOUNTS = [
  {
    email: "volunteer@example.test",
    fullName: "TNV demo",
    role: "VOLUNTEER",
    status: "ACTIVE",
  },
  {
    email: "coordinator@example.test",
    fullName: "Điều phối demo",
    role: "COORDINATOR",
    status: "ACTIVE",
  },
  {
    email: "primary@example.test",
    fullName: "Điều phối chính demo",
    role: "PRIMARY_COORDINATOR",
    status: "ACTIVE",
  },
  {
    email: "inactive@example.test",
    fullName: "Tài khoản tạm khóa",
    role: "VOLUNTEER",
    status: "INACTIVE",
  },
] as const;

interface Account {
  profile: ProfileDTO;
  digest: string;
  verified: boolean;
}
interface Ticket {
  code: string;
  state: string;
  email: string;
  kind: "verified" | "recovery";
  expires: number;
}
interface Database {
  accounts: Account[];
  tickets: Ticket[];
  session: { id: string; expires: number } | null;
  recovery: { id: string; expires: number } | null;
  sentAt: Record<string, number>;
}
export const MOCK_AUTH_KEY = "mhx.hm1.mock-auth.v1";
const hour = 3_600_000;

export interface MockAuthPort extends AuthPort {
  mode: "mock";
  demoLink(email: string, kind: Ticket["kind"]): string | null;
  setNextDelivery(outcome: "normal" | "unknown" | "error"): void;
}

/** Mô phỏng cục bộ; không cấp JWT hoặc bảo đảm bảo mật phía server. */
export function createMockAuth(options: {
  storage: Pick<Storage, "getItem" | "setItem">;
  now?: () => number;
  wait?: () => Promise<void>;
  listen?: (listener: () => void) => () => void;
}): MockAuthPort {
  const now = options.now ?? Date.now;
  const wait =
    options.wait ??
    (() => new Promise<void>((resolve) => setTimeout(resolve, 250)));
  let delivery: "normal" | "unknown" | "error" = "normal";
  // Tuần tự ghi trong instance mock; cạnh tranh thật cần BE xử lý.
  let chain: Promise<unknown> = Promise.resolve();
  const digest = async (password: string) => {
    const bytes = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(`DEMO-ONLY:${password}`),
    );
    return Array.from(new Uint8Array(bytes), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
  };
  async function load(): Promise<Database> {
    const raw = options.storage.getItem(MOCK_AUTH_KEY);
    if (raw) {
      try {
        const db = JSON.parse(raw) as Database;
        if (
          Array.isArray(db.accounts) &&
          Array.isArray(db.tickets) &&
          db.sentAt &&
          "session" in db
        )
          return db;
      } catch {
        /* Dữ liệu demo hỏng: không khôi phục thành phiên hợp lệ. */
      }
      throw new AuthError(
        "INVALID_INPUT",
        "Dữ liệu mock bị hỏng. Xóa dữ liệu demo trong trình duyệt rồi tải lại.",
      );
    }
    const passwordDigest = await digest(MOCK_PASSWORD);
    return {
      accounts: MOCK_ACCOUNTS.map((account, index) => ({
        profile: { ...account, id: `mock-user-${index + 1}`, phone: null },
        digest: passwordDigest,
        verified: true,
      })),
      tickets: [],
      session: null,
      recovery: null,
      sentAt: {},
    };
  }
  const save = (db: Database) =>
    options.storage.setItem(MOCK_AUTH_KEY, JSON.stringify(db));
  function operation<T>(fn: (db: Database) => Promise<T> | T): Promise<T> {
    const next = chain.then(async () => {
      await wait();
      return fn(await load());
    });
    chain = next.catch(() => undefined);
    return next;
  }
  function send(db: Database, email: string, kind: Ticket["kind"]) {
    const key = `${kind}:${email}`;
    const previous = db.sentAt[key];
    if (previous !== undefined && now() < previous + 60_000)
      throw new AuthError(
        "RATE_LIMITED",
        "Vui lòng đợi đủ 60 giây trước khi gửi lại (mock).",
      );
    const outcome = delivery;
    delivery = "normal";
    if (outcome === "error")
      throw new AuthError(
        "NETWORK",
        "Chưa gửi được yêu cầu. Vui lòng thử lại.",
      );
    db.sentAt[key] = now();
    if (db.accounts.some((account) => account.profile.email === email)) {
      db.tickets = db.tickets.filter(
        (ticket) => ticket.email !== email || ticket.kind !== kind,
      );
      db.tickets.push({
        email,
        kind,
        code: crypto.randomUUID(),
        state: crypto.randomUUID(),
        expires: now() + (kind === "verified" ? 24 * hour : hour / 2),
      });
    }
    save(db);
    if (outcome === "unknown")
      throw new AuthError(
        "UNKNOWN",
        "Chưa rõ kết quả gửi email. Hãy kiểm tra trạng thái hoặc hộp thư trước khi gửi lại.",
      );
    return { retryAt: new Date(now() + 60_000).toISOString() };
  }
  const port: MockAuthPort = {
    mode: "mock",
    restore: () =>
      operation((db) => {
        if (!db.session) return { status: "guest" };
        // Giữ mốc hết hạn tới login/logout để lần restore kế tiếp vẫn hiện đúng lý do.
        if (db.session.expires <= now()) return { status: "expired" };
        const account = db.accounts.find(
          (item) => item.profile.id === db.session?.id,
        );
        if (!account?.verified) {
          db.session = null;
          save(db);
          return { status: "guest" };
        }
        if (account.profile.status !== "ACTIVE") return { status: "inactive" };
        return {
          status: "active",
          profile: { ...account.profile },
          expiresAt: new Date(db.session.expires).toISOString(),
        };
      }),
    login: (input) =>
      operation(async (db) => {
        // Đổi tài khoản luôn xóa phiên trước, kể cả khi lần đăng nhập mới bị từ chối.
        db.session = null;
        db.recovery = null;
        save(db);
        const account = db.accounts.find(
          (item) => item.profile.email === normalizeEmail(input.email),
        );
        if (!account || account.digest !== (await digest(input.password)))
          throw new AuthError(
            "INVALID_CREDENTIALS",
            "Email hoặc mật khẩu không đúng.",
          );
        if (!account.verified)
          throw new AuthError(
            "EMAIL_UNVERIFIED",
            "Email chưa được xác thực. Vui lòng kiểm tra hộp thư.",
          );
        if (account.profile.status === "INACTIVE")
          return { status: "inactive" };
        db.session = { id: account.profile.id, expires: now() + hour };
        save(db);
        return {
          status: "active",
          profile: { ...account.profile },
          expiresAt: new Date(db.session.expires).toISOString(),
        };
      }),
    register: (input: SignUpInput) =>
      operation(async (db) => {
        const email = normalizeEmail(input.email);
        if (
          !validEmail(email) ||
          !input.fullName.trim() ||
          input.fullName.trim().length > 150 ||
          !validDemoPassword(input.password)
        )
          throw new AuthError(
            "INVALID_INPUT",
            "Vui lòng kiểm tra thông tin tài khoản.",
          );
        if (db.accounts.some((item) => item.profile.email === email))
          throw new AuthError(
            "EMAIL_TAKEN",
            "Không thể tạo tài khoản với email này. Hãy đăng nhập hoặc khôi phục mật khẩu.",
          );
        db.accounts.push({
          profile: {
            id: crypto.randomUUID(),
            email,
            fullName: input.fullName.trim(),
            phone: null,
            role: "VOLUNTEER",
            status: "ACTIVE",
          },
          digest: await digest(input.password),
          verified: false,
        });
        return send(db, email, "verified");
      }),
    resendVerification: (email) =>
      operation((db) => send(db, normalizeEmail(email), "verified")),
    verificationStatus: (email) =>
      operation((db) =>
        Boolean(
          db.accounts.find(
            (item) => item.profile.email === normalizeEmail(email),
          )?.verified,
        ),
      ),
    completeCallback: (input) =>
      operation((db) => {
        const ticket = db.tickets.find(
          (item) => item.code === input.code && item.state === input.state,
        );
        if (!ticket)
          throw new AuthError(
            "LINK_INVALID",
            "Liên kết không hợp lệ hoặc đã được sử dụng.",
          );
        if (ticket.expires <= now())
          throw new AuthError(
            "LINK_EXPIRED",
            "Liên kết đã hết hạn. Vui lòng yêu cầu liên kết mới.",
          );
        const account = db.accounts.find(
          (item) => item.profile.email === ticket.email,
        );
        if (!account)
          throw new AuthError("LINK_INVALID", "Liên kết không hợp lệ.");
        if (ticket.kind === "verified") account.verified = true;
        else {
          db.recovery = { id: account.profile.id, expires: ticket.expires };
          db.session = null;
        }
        db.tickets = db.tickets.filter((item) => item !== ticket);
        save(db);
        return { kind: ticket.kind };
      }),
    requestRecovery: (email) =>
      operation((db) => send(db, normalizeEmail(email), "recovery")),
    canResetPassword: () =>
      operation((db) => Boolean(db.recovery && db.recovery.expires > now())),
    resetPassword: (password) =>
      operation(async (db) => {
        if (!db.recovery || db.recovery.expires <= now())
          throw new AuthError(
            "LINK_EXPIRED",
            "Phiên đặt lại mật khẩu đã hết hạn.",
          );
        const account = db.accounts.find(
          (item) => item.profile.id === db.recovery?.id,
        );
        if (!account)
          throw new AuthError(
            "LINK_INVALID",
            "Phiên đặt lại mật khẩu không hợp lệ.",
          );
        if (!validDemoPassword(password))
          throw new AuthError(
            "INVALID_INPUT",
            "Mật khẩu cần ít nhất 8 ký tự, gồm chữ và số (mock).",
          );
        account.digest = await digest(password);
        db.recovery = null;
        db.session = null;
        db.tickets = db.tickets.filter(
          (ticket) =>
            ticket.email !== account.profile.email ||
            ticket.kind !== "recovery",
        );
        save(db);
      }),
    logout: () =>
      operation((db) => {
        db.session = null;
        db.recovery = null;
        save(db);
      }),
    subscribe: options.listen,
    demoLink(email, kind) {
      try {
        const db = JSON.parse(
          options.storage.getItem(MOCK_AUTH_KEY) ?? "null",
        ) as Database | null;
        const ticket = db?.tickets.find(
          (item) => item.email === normalizeEmail(email) && item.kind === kind,
        );
        return ticket
          ? `/tai-khoan/callback?code=${encodeURIComponent(ticket.code)}&state=${encodeURIComponent(ticket.state)}`
          : null;
      } catch {
        return null;
      }
    },
    setNextDelivery(outcome) {
      delivery = outcome;
    },
  };
  return port;
}

/** Role chỉ là dữ liệu hiển thị; capability phải do HM2/BE cấp riêng. */
export const roleLabels: Record<GlobalRole, string> = {
  VOLUNTEER: "Tình nguyện viên",
  COORDINATOR: "Điều phối viên",
  PRIMARY_COORDINATOR: "Điều phối viên chính",
};
