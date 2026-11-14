import SiteLayout from "@/components/layout/SiteLayout";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import Hm4Page from "./Hm4Page";
import type { Hm4Dependencies } from "./contracts";

/** Router chung inject service HTTP, quyền (trong `dependencies.access`) và header của phiên; thiếu service thì trang báo chưa sẵn sàng, không tự gọi Supabase. */
export default function Hm4Route({
  dependencies,
  header,
}: {
  dependencies?: Hm4Dependencies;
  header?: SiteHeaderProps;
}) {
  return (
    <SiteLayout surface {...header}>
      <Hm4Page dependencies={dependencies} />
    </SiteLayout>
  );
}
