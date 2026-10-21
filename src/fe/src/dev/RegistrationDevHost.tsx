import { useMemo, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { RegistrationProvider } from "@/features/registrations/RegistrationProvider";
import { browserRegistrationJournal } from "@/services/registrations/journal";
import type { RegistrationSession } from "@/services/registrations/contracts";
import {
  registrationIds,
  registrationMockTime,
} from "@/services/registrations/fixtures";
import {
  createMockRegistrationRepository,
  type RegistrationScenario,
} from "@/services/registrations/mock";
import { paths, shiftRegistrationPath } from "@/routes/paths";

const actorKey = "mhx.hm6.preview.actor";
const actors = [
  { value: "guest", label: "Khách (mock)" },
  { value: registrationIds.volunteer, label: "TNV demo (mock)" },
  { value: registrationIds.second, label: "TNV thứ hai (mock)" },
  { value: "inactive", label: "Tài khoản khóa (mock)" },
  { value: "expired", label: "Phiên hết hạn (mock)" },
];
function sessionFor(value: string): RegistrationSession {
  if (value === registrationIds.volunteer || value === registrationIds.second)
    return {
      status: "active",
      account: {
        id: value,
        displayName:
          value === registrationIds.volunteer ? "TNV demo" : "TNV thứ hai",
      },
    };
  return {
    status: value === "inactive" || value === "expired" ? value : "guest",
  };
}
function initialActor() {
  try {
    return sessionStorage.getItem(actorKey) ?? "guest";
  } catch {
    return "guest";
  }
}
const scenarios: { value: RegistrationScenario; label: string }[] = [
  { value: "normal", label: "Thành công" },
  { value: "unknown-after", label: "Mất phản hồi sau cập nhật" },
  { value: "network-before", label: "Lỗi mạng trước gửi" },
  { value: "pending", label: "Đang xử lý, kiểm tra sau" },
  { value: "full", label: "Hết chỗ khi xác nhận" },
  { value: "conflict", label: "Trùng lịch khi xác nhận" },
  { value: "closed", label: "Hết hạn khi xác nhận" },
  { value: "reject", label: "Từ chối quyền" },
];
export default function RegistrationDevHost({
  children,
}: {
  children: ReactNode;
}) {
  const location = useLocation();
  const [actor, setActor] = useState(initialActor);
  const [scenario, setScenario] = useState<RegistrationScenario>("normal");
  const [notice, setNotice] = useState("");
  const [resetVersion, setResetVersion] = useState(0);
  const repository = useMemo(
    () =>
      createMockRegistrationRepository({
        storage: {
          getItem: (key) => localStorage.getItem(key),
          setItem: (key, value) => localStorage.setItem(key, value),
        },
      }),
    [],
  );
  const session = useMemo(() => sessionFor(actor), [actor]);
  const service = useMemo(
    () => repository.forSession(() => session),
    [repository, session],
  );
  const selectActor = (value: string | null) => {
    const next = value ?? "guest";
    setActor(next);
    try {
      sessionStorage.setItem(actorKey, next);
    } catch {
      /* Preview trong bộ nhớ. */
    }
    setNotice("");
  };
  return (
    <>
      {location.pathname !== paths.components && (
        <aside
          aria-label="Công cụ thử HM6"
          className="border-b bg-warning-surface p-4 text-warning"
        >
          <div className="site-container space-y-3">
            <p className="font-semibold">
              Thử HM6 · Phiên và dữ liệu giả lập, chưa phải Auth thật.
            </p>
            <div className="grid items-end gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_auto_auto]">
              <label className="grid gap-2 text-sm">
                Phiên demo
                <Select
                  aria-label="Phiên demo HM6"
                  value={actor}
                  options={actors}
                  onValueChange={selectActor}
                />
              </label>
              <label className="grid gap-2 text-sm">
                Kịch bản thao tác
                <Select
                  aria-label="Kịch bản đăng ký mock"
                  value={scenario}
                  options={scenarios}
                  onValueChange={(value) =>
                    setScenario((value ?? "normal") as RegistrationScenario)
                  }
                />
              </label>
              <Button
                variant="outline"
                onClick={() => {
                  repository.setScenario(scenario);
                  setNotice(
                    `Đã chọn “${scenarios.find((s) => s.value === scenario)?.label}”. Tiếp theo, mở ca → bấm đăng ký → xác nhận. Kịch bản dùng một lần, không tự gửi yêu cầu.`,
                  );
                }}
              >
                Áp dụng kịch bản
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  [registrationIds.volunteer, registrationIds.second].forEach(
                    (id) => browserRegistrationJournal.clear(id),
                  );
                  repository.reset();
                  setResetVersion((v) => v + 1);
                  setNotice("Đã đặt lại dữ liệu mock HM6.");
                }}
              >
                Đặt lại mock HM6
              </Button>
            </div>
            <p className="text-xs">
              Giờ mock cố định: {registrationMockTime}. API thật sử dụng giờ máy
              chủ.
            </p>
            <nav
              aria-label="Ca mẫu HM6"
              className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold"
            >
              {[
                { id: registrationIds.shift, label: "Ca còn chỗ" },
                { id: registrationIds.full, label: "Ca đầy" },
                { id: registrationIds.conflict, label: "Ca trùng lịch" },
                { id: registrationIds.closed, label: "Ca hết hạn" },
                { id: registrationIds.cancelled, label: "Ca đã hủy" },
              ].map((item) => (
                <Link
                  key={item.id}
                  className="underline"
                  to={shiftRegistrationPath(registrationIds.campaign, item.id)}
                >
                  {item.label}
                </Link>
              ))}
              <button
                className="underline"
                onClick={() => {
                  repository.failNextRead();
                  setResetVersion((v) => v + 1);
                }}
              >
                Mô phỏng lỗi tải ca
              </button>
            </nav>
            {notice && (
              <p role="status" className="text-sm">
                {notice}
              </p>
            )}
          </div>
        </aside>
      )}
      <RegistrationProvider
        key={`${actor}:${resetVersion}`}
        session={session}
        service={service}
        onLogout={() => selectActor("guest")}
      >
        {children}
      </RegistrationProvider>
    </>
  );
}
