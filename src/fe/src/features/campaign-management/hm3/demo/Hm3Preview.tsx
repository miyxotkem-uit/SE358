import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { paths } from "@/routes/paths";
import Hm3Page from "../Hm3Page";
import type { createHm3Demo, DemoFault } from "../demo-service";
import type { Hm3Dependencies } from "../contracts";

/** Chỉ được import từ preview dev/test. Không phải Auth hay composition production. */
export default function Hm3Preview({
  runtime,
  scenario,
  onScenarioChange,
  header,
  dependencies,
}: {
  runtime: ReturnType<typeof createHm3Demo>;
  scenario: string;
  onScenarioChange: (value: string) => void;
  header: SiteHeaderProps;
  dependencies: Hm3Dependencies;
}) {
  const location = useLocation();
  const [feedback, setFeedback] = useState("");
  const fault = (value: DemoFault) => {
    runtime.control.nextCommand(value);
    setFeedback(`Đã chọn kịch bản lần lưu tiếp theo: ${value}`);
  };
  return (
    <SiteLayout surface coordinatorBrand {...header}>
      <details
        className="rounded-lg border border-warning/20 bg-warning-surface p-4 text-sm"
        data-testid="hm3-preview-controls"
      >
        <summary className="cursor-pointer font-semibold text-warning">
          Bản xem HM3 · Dữ liệu mô phỏng
        </summary>
        <p className="my-3 text-muted-foreground">
          Chỉ dùng để kiểm tra giao diện. Chưa kết nối đăng nhập, phân quyền
          hoặc lưu dữ liệu thật.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="font-semibold" htmlFor="hm3-scenario">
              Bối cảnh kiểm thử
            </label>
            <Select
              id="hm3-scenario"
              aria-label="Bối cảnh kiểm thử"
              value={scenario}
              onValueChange={(value) => {
                if (value) {
                  onScenarioChange(value);
                }
              }}
              options={[
                { value: "coordinator", label: "ĐPV có quyền tạo và sửa" },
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
          <div className="flex flex-wrap items-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                runtime.control.failNextRead();
                setFeedback("Lần tải tiếp theo sẽ báo lỗi.");
              }}
            >
              Lỗi lần tải tiếp
            </Button>
            <Button variant="outline" onClick={() => fault("reject")}>
              Từ chối lần lưu tiếp
            </Button>
            <Button variant="outline" onClick={() => fault("unknown-before")}>
              Unknown trước lưu
            </Button>
            <Button variant="outline" onClick={() => fault("unknown-after")}>
              Unknown sau lưu
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                const parts = location.pathname.split("/");
                const campaign = runtime.data.campaigns.find(
                  (row) => row.id === parts[3],
                );
                const activity = runtime.data.activities.find(
                  (row) => row.campaignId === parts[3] && row.id === parts[5],
                );
                if (activity) {
                  activity.version += 1;
                  activity.name = "Hoạt động cập nhật từ phiên khác";
                } else if (campaign) {
                  campaign.version += 1;
                  campaign.title = "Chiến dịch cập nhật từ phiên khác";
                }
                setFeedback(
                  "Đã mô phỏng phiên bản mới từ một phiên làm việc khác.",
                );
              }}
            >
              Mô phỏng xung đột
            </Button>
          </div>
        </div>
        <p className="mt-3 text-muted-foreground">{feedback}</p>
      </details>
      {location.pathname.startsWith(paths.coordinatorCampaigns) ? (
        <Hm3Page dependencies={dependencies} />
      ) : (
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">Ngoài phạm vi bản xem HM3</h1>
          <Link
            to={paths.coordinatorCampaigns}
            className="font-semibold text-brand-strong underline"
          >
            Về chiến dịch được giao
          </Link>
        </div>
      )}
    </SiteLayout>
  );
}
