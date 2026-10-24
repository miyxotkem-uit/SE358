import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useLocation } from "react-router-dom";
import { paths } from "@/routes/paths";
import { permissionJournal } from "@/services/permissions/command-journal";
import { Select } from "@/components/ui/select";
import { PermissionProvider } from "@/features/permissions/PermissionProvider";
import type { PermissionSession } from "@/services/permissions/contracts";
import { permissionActors } from "@/services/permissions/fixtures";
import {
  createMockPermissionRepository,
  PERMISSION_MOCK_KEY,
  type PermissionScenario,
} from "@/services/permissions/mock";

const actorKey = "mhx.hm2.preview.actor";
function initialSession(): PermissionSession {
  try {
    const id = sessionStorage.getItem(actorKey);
    return permissionActors.some((item) => item.value === id) && id !== "guest"
      ? { status: "active", accountId: id! }
      : { status: "guest" };
  } catch {
    return { status: "guest" };
  }
}
/** Chỉ dùng ở dev, nhận diện tường minh; khi ghép HM1 thì bỏ host này. */
export default function PermissionDevHost({
  children,
}: {
  children: ReactNode;
}) {
  const location = useLocation();
  const [session, setSession] = useState<PermissionSession>(initialSession);
  const [scenario, setScenario] = useState<PermissionScenario>("normal");
  const [notice, setNotice] = useState("");
  const repository = useMemo(
    () =>
      createMockPermissionRepository({
        storage: {
          getItem: (key) => localStorage.getItem(key),
          setItem: (key, value) => localStorage.setItem(key, value),
        },
      }),
    [],
  );
  const service = useMemo(
    () => repository.forSession(() => session),
    [repository, session],
  );
  useEffect(() => {
    const listener = (event: StorageEvent) => {
      if (event.key === PERMISSION_MOCK_KEY || event.key === null)
        repository.invalidate();
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, [repository]);
  function selectActor(value: string | null) {
    const id = value ?? "guest";
    setSession(
      id === "guest"
        ? { status: "guest" }
        : { status: "active", accountId: id },
    );
    try {
      sessionStorage.setItem(actorKey, id);
    } catch {
      /* Phiên preview vẫn chạy trong bộ nhớ. */
    }
    setNotice("");
  }
  return (
    <>
      {location.pathname !== paths.components && (
        <aside
          aria-label="Công cụ thử HM2"
          className="border-b bg-warning-surface p-4 text-warning"
        >
          <div className="site-container space-y-3">
            <p className="font-semibold">
              Thử HM2 · Phiên demo, chưa phải đăng nhập Auth. Chỉ dùng dữ liệu
              giả.
            </p>
            <div className="grid items-end gap-3 md:grid-cols-2 xl:grid-cols-[minmax(240px,1fr)_minmax(220px,1fr)_auto_auto_auto]">
              <label className="grid gap-2 text-sm">
                Phiên demo
                <Select
                  aria-label="Phiên demo HM2"
                  value={
                    session.status === "active" ? session.accountId : "guest"
                  }
                  onValueChange={selectActor}
                  options={permissionActors}
                />
              </label>
              <label className="grid gap-2 text-sm">
                Kịch bản command
                <Select
                  aria-label="Kịch bản command mock"
                  value={scenario}
                  onValueChange={(value) =>
                    setScenario((value ?? "normal") as PermissionScenario)
                  }
                  options={[
                    { value: "normal", label: "Thành công" },
                    { value: "network-before", label: "Lỗi mạng trước gửi" },
                    { value: "reject", label: "Từ chối quyền" },
                    {
                      value: "unknown-after",
                      label: "Mất phản hồi sau cập nhật",
                    },
                    { value: "pending", label: "Đang xử lý, kiểm tra sau" },
                  ]}
                />
              </label>
              <Button
                variant="outline"
                onClick={() => {
                  repository.setScenario(scenario);
                  setNotice("Đã áp dụng kịch bản cho command kế tiếp.");
                }}
              >
                Áp dụng kịch bản
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  repository.failNextRead();
                  repository.invalidate();
                }}
              >
                Mô phỏng lỗi tải quyền
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  permissionActors.forEach((actor) => {
                    if (actor.value !== "guest")
                      permissionJournal.clear(actor.value);
                  });
                  repository.reset();
                  setNotice("Đã đặt lại dữ liệu mock HM2.");
                }}
              >
                Đặt lại mock HM2
              </Button>
            </div>
            {notice && (
              <p role="status" className="text-sm">
                {notice}
              </p>
            )}
          </div>
        </aside>
      )}
      <PermissionProvider
        key={session.status === "active" ? session.accountId : session.status}
        session={session}
        service={service}
        onLogout={() => selectActor("guest")}
      >
        {children}
      </PermissionProvider>
    </>
  );
}
