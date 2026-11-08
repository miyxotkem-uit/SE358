import { useState } from "react";
import { Link } from "react-router-dom";
import { useVolunteerSession } from "./session-context";
import type { MockAuthPort } from "./mock-auth";

/** Chỉ hộp thư thử trong dev; link được phát bởi mock, không từ verified/role query. */
export function DemoMail({
  email,
  kind,
  returnTo,
}: {
  email: string;
  kind: "verified" | "recovery";
  returnTo: string;
}) {
  const { port } = useVolunteerSession();
  const [outcome, setOutcome] = useState("normal");
  if (!import.meta.env.DEV || port.mode !== "mock") return null;
  const mock = port as MockAuthPort;
  const link = mock.demoLink(email, kind);
  return (
    <details className="space-y-3 rounded-lg border p-3 text-xs text-muted-foreground">
      <summary className="cursor-pointer">
        Hộp thư mock · chỉ dành cho thử nghiệm
      </summary>
      {link ? (
        <Link
          className="block py-3 font-semibold text-brand-strong underline"
          to={`${link}&returnTo=${encodeURIComponent(returnTo)}`}
        >
          Mở liên kết {kind === "verified" ? "xác thực" : "khôi phục"} mock
        </Link>
      ) : (
        <p>Chưa có liên kết mock cho địa chỉ này.</p>
      )}
      <label className="grid gap-2">
        Kết quả lần gửi email kế tiếp
        <select
          aria-label="Kết quả gửi email mock"
          className="min-h-11 rounded-md border bg-background px-2"
          value={outcome}
          onChange={(event) => {
            const value = event.target.value as "normal" | "unknown" | "error";
            setOutcome(value);
            mock.setNextDelivery(value);
          }}
        >
          <option value="normal">Bình thường</option>
          <option value="unknown">Mất phản hồi sau gửi</option>
          <option value="error">Lỗi trước gửi</option>
        </select>
      </label>
    </details>
  );
}
