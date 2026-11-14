import SiteLayout from "@/components/layout/SiteLayout";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import Hm4Page from "./Hm4Page";
import type { Hm4Dependencies } from "./contracts";

/** Router chung inject service HTTP, quyền và header của phiên; thiếu service thì trang báo chưa sẵn sàng, không tự gọi Supabase. */
export default function Hm4Route({
  dependencies,
  access,
  header,
}: {
  dependencies?: Hm4Dependencies;
  access?: Hm4Dependencies["access"];
  header?: SiteHeaderProps;
}) {
  const deps =
    dependencies && access ? { ...dependencies, access } : dependencies;
  return (
    <SiteLayout surface {...header}>
      <Hm4Page dependencies={deps} />
    </SiteLayout>
  );
}
