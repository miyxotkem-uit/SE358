import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import { createFixedClock } from "@/contracts/ports";
import { safeReturnTo } from "@/lib/navigation";
import { campaignPath, paths, shiftRegistrationPath } from "@/routes/paths";
import { demoImages } from "../assets";
import type { PublicDependencies } from "../contracts";
import { createCatalogFixtures, HM5_DEMO_NOW } from "./fixtures";
import { createCatalogDemo } from "./service";

export interface PublicDemoComposition {
  dependencies: PublicDependencies;
  controls: ReactNode;
  header: SiteHeaderProps;
  handoffNotice: ReactNode;
}
type Variant = Parameters<typeof createCatalogFixtures>[0];
const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/** Một composition dev cho catalog/props phiên giả. Không tạo Auth/provider hoặc store đăng ký. */
export default function PublicDemoScope({
  children,
}: {
  children: (value: PublicDemoComposition) => ReactNode;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [scenario, setScenario] = useState("guest");
  const [variant, setVariant] = useState<Variant>("normal");
  const [refresh, setRefresh] = useState(0);
  const [feedback, setFeedback] = useState("");
  const createRuntime = (value: Variant) => {
    let failedSelection = false;
    return {
      ...createCatalogDemo({
        clock: createFixedClock(HM5_DEMO_NOW),
        data: createCatalogFixtures(value),
        images: demoImages,
      }),
      rejectNextSelection() {
        failedSelection = true;
      },
      async prepareSelection() {
        await new Promise<void>((resolve) => setTimeout(resolve, 250));
        if (failedSelection) {
          failedSelection = false;
          throw new Error(
            "Chưa chuyển được sang bước đăng ký. Dữ liệu ca được giữ nguyên; vui lòng thử lại.",
          );
        }
      },
    };
  };
  const [runtime, setRuntime] = useState(() => createRuntime("normal"));
  const active = ["volunteer", "coordinator", "primary"].includes(scenario);
  const header: SiteHeaderProps = {
    loginTo: paths.login,
    session: active
      ? {
          status: "active",
          displayName: "N02-C Demo",
          roleLabel:
            scenario === "primary"
              ? "Điều phối viên chính"
              : scenario === "coordinator"
                ? "Điều phối viên"
                : "Tình nguyện viên",
        }
      : scenario === "checking"
        ? { status: "checking" }
        : scenario === "expired"
          ? { status: "expired" }
          : { status: "guest" },
    navigation: [
      { id: "home", label: "Trang chủ", to: paths.home, end: true },
      { id: "campaigns", label: "Chiến dịch", to: paths.campaigns },
      // Grants của fixture hiển thị, không phải suy capability server từ nhãn role.
      ...(["coordinator", "primary"].includes(scenario)
        ? [
            {
              id: "management",
              label:
                scenario === "primary"
                  ? "Chiến dịch quản lý"
                  : "Chiến dịch được giao",
              to: paths.coordinatorCampaigns,
            },
          ]
        : []),
      ...(scenario === "primary"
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
  const selection: unknown = location.state?.hm5Selection;
  let handoffNotice: ReactNode = null;
  if (
    record(selection) &&
    record(selection.selection) &&
    record(selection.snapshot) &&
    record(selection.snapshot.shift)
  ) {
    const { campaignId, shiftId } = selection.selection;
    const { title, id } = selection.snapshot.shift;
    if (
      typeof campaignId === "string" &&
      typeof shiftId === "string" &&
      shiftId === id &&
      typeof title === "string"
    ) {
      const previous = new URL(
        safeReturnTo(location.state?.from),
        "https://volunteer.invalid",
      );
      const search =
        previous.pathname === campaignPath(campaignId) ? previous.search : "";
      handoffNotice = (
        <aside
          aria-label="Ca đã chọn từ tra cứu"
          className="space-y-3 rounded-xl border bg-info-surface p-5 text-info"
        >
          <p className="font-semibold">Bạn đã chọn ca: {title}</p>
          <p className="text-sm">
            ID ca: {shiftId}. Chưa giữ chỗ hoặc gửi đăng ký. Auth/HM6 trên nhánh
            này đang là màn chờ ghép.
          </p>
          <Link
            className="inline-flex min-h-11 items-center font-semibold underline"
            to={`${campaignPath(campaignId)}${search}#ca-${encodeURIComponent(shiftId)}`}
          >
            Quay lại ca đã chọn
          </Link>
        </aside>
      );
    }
  }
  return children({
    header,
    handoffNotice,
    dependencies: {
      service: runtime.service,
      header,
      refreshKey: refresh,
      onSelectShift: async (selected, snapshot) => {
        await runtime.prepareSelection();
        const returnTo = shiftRegistrationPath(
          selected.campaignId,
          selected.shiftId,
        );
        navigate(
          active
            ? returnTo
            : `${paths.login}?${new URLSearchParams({ returnTo })}`,
          {
            state: {
              hm5Selection: { selection: selected, snapshot },
              returnTo,
              from: location.pathname + location.search + location.hash,
            },
          },
        );
      },
    },
    controls: (
      <div className="site-container py-8">
        <details
          data-testid="hm5-preview-controls"
          className="space-y-4 rounded-xl border border-warning/20 bg-warning-surface p-4 text-sm"
        >
          <summary className="cursor-pointer font-semibold text-warning">
            Bản xem HM5 · Dữ liệu mô phỏng
          </summary>
          <p className="text-muted-foreground">
            Catalog tại 18/06/2027, giờ Việt Nam. Các mẫu phiên chỉ kiểm UI,
            chưa phải đăng nhập/quyền thật. Không tạo đăng ký hoặc giữ chỗ.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="hm5-session">Bối cảnh tài khoản</label>
              <Select
                id="hm5-session"
                aria-label="Bối cảnh tài khoản"
                value={scenario}
                onValueChange={(value) => {
                  if (value) setScenario(value);
                }}
                options={[
                  { value: "guest", label: "Khách" },
                  { value: "volunteer", label: "Tình nguyện viên" },
                  { value: "coordinator", label: "Điều phối viên" },
                  { value: "primary", label: "Điều phối viên chính" },
                  { value: "checking", label: "Đang kiểm tra phiên" },
                  { value: "expired", label: "Phiên hết hạn" },
                ]}
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="hm5-data">Kịch bản catalog</label>
              <Select
                id="hm5-data"
                aria-label="Kịch bản catalog"
                value={variant ?? "normal"}
                onValueChange={(value) => {
                  if (
                    ["normal", "pagination", "empty", "missing"].includes(
                      value ?? "",
                    )
                  ) {
                    const next = value as Variant;
                    setVariant(next);
                    setRuntime(createRuntime(next));
                  }
                }}
                options={[
                  { value: "normal", label: "Theo thiết kế · 3 chiến dịch" },
                  { value: "pagination", label: "Dữ liệu kiểm phân trang" },
                  { value: "empty", label: "Catalog trống" },
                  { value: "missing", label: "Thiếu ảnh/nội dung/ca" },
                ]}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="outline"
              onClick={() => {
                runtime.control.failNextRead();
                setRefresh((value) => value + 1);
              }}
            >
              Giả lập lỗi tải
            </Button>
            <Button
              variant="outline"
              onClick={() => setRefresh((value) => value + 1)}
            >
              Tải lại dữ liệu
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                runtime.rejectNextSelection();
                setFeedback(
                  "Lần chọn ca tiếp theo sẽ báo lỗi bàn giao; chưa gửi đăng ký.",
                );
              }}
            >
              Lỗi lần chọn ca tiếp
            </Button>
          </div>
          <p className="text-muted-foreground">{feedback}</p>
        </details>
      </div>
    ),
  });
}
