import {
  matchPath,
  useLocation,
  useNavigate,
  useOutletContext,
} from "react-router-dom";
import { ResourceState } from "@/components/shared/ResourceState";
import { paths } from "@/routes/paths";
import type { Hm3Dependencies } from "./contracts";
import { listReturn } from "./presentation";
import CampaignListPage from "./CampaignListPage";
import CampaignPage from "./CampaignPage";
import ActivitiesPage from "./ActivitiesPage";

/** Ghép vào bảy route HM3 của BrowserRouter chung. Không sở hữu Auth/provider. */
export default function Hm3Page({
  dependencies: supplied,
}: {
  dependencies?: Hm3Dependencies;
}) {
  const context = useOutletContext<{ hm3?: Hm3Dependencies } | undefined>();
  const dependencies = supplied ?? context?.hm3;
  const navigate = useNavigate();
  const location = useLocation();
  if (!dependencies)
    return (
      <ResourceState
        status="error"
        message="Khu vực quản lý chưa sẵn sàng. Vui lòng quay lại sau."
      />
    );
  if (dependencies.access.state === "checking")
    return <ResourceState status="loading" />;
  if (dependencies.access.state !== "ready")
    return (
      <ResourceState
        status="forbidden"
        message={
          dependencies.access.state === "expired"
            ? "Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại."
            : "Bạn chưa được cấp quyền vào khu vực này."
        }
        onBack={() => navigate(paths.home)}
      />
    );
  return (
    <Hm3Content
      key={`${dependencies.access.principalKey}:${location.pathname}`}
      dependencies={dependencies}
    />
  );
}
function Hm3Content({ dependencies }: { dependencies: Hm3Dependencies }) {
  const location = useLocation();
  const from = listReturn(location.state?.from);
  if (matchPath(paths.coordinatorCampaigns, location.pathname))
    return <CampaignListPage dependencies={dependencies} />;
  if (matchPath(paths.campaignCreate, location.pathname))
    return <CampaignPage editing dependencies={dependencies} from={from} />;
  for (const [path, editing] of [
    [paths.activityCreate, true],
    [paths.activityEdit, true],
    [paths.activities, false],
  ] as const) {
    const match = matchPath(path as string, location.pathname);
    if (match)
      return (
        <ActivitiesPage
          campaignId={match.params.campaignId!}
          activityId={match.params.activityId}
          editing={editing}
          dependencies={dependencies}
          from={from}
        />
      );
  }
  for (const [path, editing] of [
    [paths.campaignEdit, true],
    [paths.campaignManage, false],
  ] as const) {
    const match = matchPath(path, location.pathname);
    if (match)
      return (
        <CampaignPage
          id={match.params.campaignId!}
          editing={editing}
          dependencies={dependencies}
          from={from}
        />
      );
  }
  return (
    <section>
      <h1 className="text-2xl font-bold">Không tìm thấy trang</h1>
    </section>
  );
}
