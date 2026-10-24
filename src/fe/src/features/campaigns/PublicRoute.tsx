import type { ReactNode } from "react";
import { useLocation, useOutletContext } from "react-router-dom";
import SiteLayout from "@/components/layout/SiteLayout";
import { ResourceState } from "@/components/shared/ResourceState";
import { paths } from "@/routes/paths";
import HomePage from "@/features/home/HomePage";
import CampaignListPage from "./CampaignListPage";
import CampaignDetailPage from "./CampaignDetailPage";
import type { PublicDependencies } from "./contracts";

import type { SiteHeaderProps } from "@/components/layout/SiteHeader";

export default function PublicRoute({
  dependencies: supplied,
  previewControls,
  headerProps,
}: {
  dependencies?: PublicDependencies;
  previewControls?: ReactNode;
  headerProps?: SiteHeaderProps;
}) {
  const context = useOutletContext<
    { publicCatalog?: PublicDependencies } | undefined
  >();
  const dependencies = supplied ?? context?.publicCatalog;
  const { pathname } = useLocation();
  const activeHeader = headerProps ?? dependencies?.header;
  return (
    <SiteLayout
      fullWidth
      navigation={[
        { id: "home", label: "Trang chủ", to: paths.home, end: true },
        { id: "campaigns", label: "Chiến dịch", to: paths.campaigns },
      ]}
      loginTo={paths.login}
      {...activeHeader}
      footerProps={{
        compact: false,
        copyright: "© 2027 Mùa Hè Xanh. Cổng thông tin dành cho sinh viên.",
        links: [
          { id: "explore", label: "Khám phá chiến dịch", to: paths.campaigns },
          {
            id: "guide",
            label: "Hướng dẫn đăng ký",
            to: `${paths.home}#huong-dan-tham-gia`,
          },
        ],
      }}
    >
      {!dependencies ? (
        <div className="site-container py-12">
          <ResourceState
            status="error"
            message="Tra cứu công khai chưa sẵn sàng. Vui lòng quay lại sau."
          />
        </div>
      ) : pathname === paths.home ? (
        <HomePage dependencies={dependencies} />
      ) : pathname === paths.campaigns ? (
        <CampaignListPage dependencies={dependencies} />
      ) : (
        <CampaignDetailPage dependencies={dependencies} />
      )}
      {previewControls}
    </SiteLayout>
  );
}
