import { useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { paths, shiftsPath } from "@/routes/paths";
import Hm4Page from "../Hm4Page";
import { HM4_DEMO_NOW } from "./fixtures";
import { createHm4Demo, type DemoAccess, type DemoFault } from "./service";

export interface Hm4DemoComposition {
  header: SiteHeaderProps;
  hm4: ReactNode;
}
const clocks: Record<string, string> = {
  baseline: HM4_DEMO_NOW,
  edit72: "2027-07-02T07:00:00+07:00",
  edit24: "2027-07-04T07:00:00+07:00",
  cancel72: "2027-07-03T07:00:00+07:00",
  cancel48: "2027-07-04T07:00:00+07:00",
  cancel24: "2027-07-05T07:00:00+07:00",
  ongoing: "2027-07-06T09:00:00+07:00",
  ended: "2027-07-06T12:00:00+07:00",
  "race-edit": "2027-07-03T06:59:00+07:00",
  "race-cancel": "2027-07-04T06:59:00+07:00",
};

/** Composition chỉ dev; một runtime qua các route, không phải Auth/repository tích hợp. */
export default function Hm4DemoScope({
  children,
}: {
  children: (value: Hm4DemoComposition) => ReactNode;
}) {
  const location = useLocation();
  const [scenario, setScenario] = useState("coordinator");
  const [clockMode, setClockMode] = useState("baseline");
  const [feedback, setFeedback] = useState("");
  const [runtime] = useState(() => {
    let instant = HM4_DEMO_NOW;
    let context = "coordinator";
    let timeContext = "baseline";
    const getAccess = (): DemoAccess => ({
      principalKey: `hm4-${context}-${timeContext}`,
      state:
        context === "expired"
          ? "expired"
          : context === "forbidden"
            ? "forbidden"
            : "ready",
      campaignIds:
        context === "scoped"
          ? ["tra-vinh"]
          : ["can-gio", "tra-vinh", "thieu-noi-dung"],
      readOnly: context === "readonly",
    });
    return {
      ...createHm4Demo({
        clock: { now: () => instant },
        getAccess,
        advanceClock: (value) => {
          instant = value;
        },
      }),
      setScenario(value: string) {
        context = value;
      },
      setClock(value: string) {
        timeContext = value;
        instant = clocks[value] ?? HM4_DEMO_NOW;
      },
    };
  });
  const isPrimary = scenario === "primary";
  const state =
    scenario === "expired"
      ? "expired"
      : scenario === "forbidden"
        ? "forbidden"
        : "ready";
  const header: SiteHeaderProps = {
    loginTo: paths.login,
    session:
      state === "ready"
        ? {
            status: "active",
            displayName: "N02-C Demo",
            roleLabel: isPrimary ? "Điều phối viên chính" : "Điều phối viên",
          }
        : { status: state },
    navigation: [
      { id: "home", label: "Trang chủ", to: paths.home, end: true },
      { id: "public", label: "Chiến dịch", to: paths.campaigns },
      {
        id: "management",
        label: isPrimary ? "Chiến dịch quản lý" : "Chiến dịch được giao",
        to: paths.coordinatorCampaigns,
        active: location.pathname.startsWith(paths.coordinatorCampaigns),
      },
      ...(isPrimary
        ? [
            {
              id: "permissions",
              label: "Quản trị điều phối",
              to: paths.permissions,
            },
          ]
        : []),
    ],
  };
  const fault = (value: DemoFault) => {
    runtime.control.nextCommand(value);
    setFeedback(`Lệnh tiếp theo: ${value}.`);
  };
  return children({
    header,
    hm4: (
      <SiteLayout surface {...header}>
        <details
          data-testid="hm4-preview-controls"
          className="space-y-4 rounded-lg border border-warning/20 bg-warning-surface p-4 text-sm"
        >
          <summary className="cursor-pointer font-semibold text-warning">
            Bản xem HM4 · Dữ liệu mô phỏng
          </summary>
          <p className="text-muted-foreground">
            Chỉ kiểm tra UI. Chưa có Auth, quyền server hoặc giao dịch cơ sở dữ
            liệu thật. Dữ liệu giữ khi chuyển trang trên cùng tab; reload khởi
            tạo lại.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="hm4-scenario">Bối cảnh kiểm thử</label>
              <Select
                id="hm4-scenario"
                aria-label="Bối cảnh kiểm thử"
                value={scenario}
                onValueChange={(value) => {
                  if (value) {
                    runtime.setScenario(value);
                    setScenario(value);
                  }
                }}
                options={[
                  { value: "coordinator", label: "ĐPV có quyền quản lý" },
                  {
                    value: "primary",
                    label: "ĐPV chính – cùng phạm vi được cấp",
                  },
                  { value: "scoped", label: "Chỉ được giao Trà Vinh" },
                  { value: "readonly", label: "Chỉ được xem" },
                  { value: "forbidden", label: "Không có quyền" },
                  { value: "expired", label: "Phiên hết hạn" },
                ]}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="hm4-clock">Thời điểm mô phỏng</label>
              <Select
                id="hm4-clock"
                aria-label="Thời điểm mô phỏng"
                value={clockMode}
                onValueChange={(value) => {
                  if (value) {
                    runtime.setClock(value);
                    setClockMode(value);
                    if (value === "race-edit")
                      runtime.control.nextCommand("edit-race");
                    if (value === "race-cancel")
                      runtime.control.nextCommand("cancel-race");
                  }
                }}
                options={[
                  { value: "baseline", label: "18/06/2027 · Mặc định" },
                  { value: "edit72", label: "Còn 72h trước chiến dịch" },
                  { value: "edit24", label: "Còn 24h trước chiến dịch" },
                  { value: "cancel72", label: "Còn 72h trước ca" },
                  { value: "cancel48", label: "Đúng 48h trước ca" },
                  { value: "cancel24", label: "Còn 24h trước ca" },
                  { value: "ongoing", label: "Ca đang diễn ra" },
                  { value: "ended", label: "Ca đã kết thúc" },
                  { value: "race-edit", label: "Hết hạn sửa khi xác nhận" },
                  { value: "race-cancel", label: "Hết hạn hủy trong dialog" },
                ]}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {[
              { id: "can-gio", label: "Ca Cần Giờ" },
              { id: "tra-vinh", label: "Nháp Trà Vinh" },
              { id: "thieu-noi-dung", label: "Nháp thiếu điều kiện" },
            ].map((item) => (
              <Link
                key={item.id}
                to={shiftsPath(item.id)}
                className="inline-flex min-h-11 items-center rounded-lg border bg-background px-4 font-semibold text-brand-strong"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                runtime.control.failNextRead();
                setFeedback("Lần tải trạng thái tiếp theo sẽ báo lỗi.");
              }}
            >
              Lỗi lần tải tiếp
            </Button>
            <Button variant="outline" onClick={() => fault("reject")}>
              Từ chối lệnh tiếp
            </Button>
            <Button variant="outline" onClick={() => fault("unknown-before")}>
              Unknown trước xử lý
            </Button>
            <Button variant="outline" onClick={() => fault("unknown-after")}>
              Unknown sau xử lý
            </Button>
            <Button variant="outline" onClick={() => fault("pending")}>
              Pending tới khi đối soát
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                const parts = location.pathname.split("/");
                runtime.control.conflict(parts[3], parts[7]);
                setFeedback(
                  "Đã mô phỏng phiên bản mới; lần lưu/xác nhận tiếp theo sẽ kiểm xung đột.",
                );
              }}
            >
              Mô phỏng xung đột
            </Button>
          </div>
          <p className="text-muted-foreground">{feedback}</p>
        </details>
        <Hm4Page
          dependencies={{
            service: runtime.service,
            access: { principalKey: `hm4-${scenario}-${clockMode}`, state },
          }}
        />
      </SiteLayout>
    ),
  });
}
