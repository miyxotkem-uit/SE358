import { useState } from "react";
import { Button } from "@/components/ui/button";
import { permissionJournal } from "@/services/permissions/command-journal";
import { permissionMessage } from "@/services/permissions/contracts";
import { usePermissions } from "./permission-context";

/** Chỉ đối soát receipt của chính phiên, không mở dữ liệu quản trị bị thu hồi. */
export function OperationRecovery() {
  const { session, service, refresh } = usePermissions();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const accountId = session.status === "active" ? session.accountId : null;
  const entry = accountId ? permissionJournal.read(accountId) : null;
  if (!entry || !accountId)
    return message ? <p role="status">{message}</p> : null;
  async function check() {
    if (pending) return;
    setPending(true);
    try {
      const result = await service.check(entry!.command);
      if (result.status === "confirmed" || result.status === "rejected") {
        permissionJournal.clear(accountId!);
        setMessage(
          result.status === "confirmed"
            ? "Đã xác nhận thao tác trước đó. Quyền truy cập hiện tại vẫn được kiểm riêng."
            : result.message,
        );
        await refresh();
      } else
        setMessage(
          "Thao tác trước đó chưa có kết quả cuối. Không gửi lại như một thao tác mới.",
        );
    } catch (error) {
      setMessage(permissionMessage(error));
    } finally {
      setPending(false);
    }
  }
  return (
    <section
      aria-label="Đối soát thao tác trước đó"
      className="space-y-3 rounded-xl border bg-background p-4"
    >
      <p>
        Một thao tác của phiên này chưa rõ kết quả. Bạn có thể kiểm tra receipt
        mà không mở dữ liệu quản trị.
      </p>
      {message && <p role="status">{message}</p>}
      <Button
        loading={pending}
        loadingText="Đang kiểm tra…"
        onClick={() => {
          void check();
        }}
      >
        Kiểm tra thao tác trước đó
      </Button>
    </section>
  );
}
