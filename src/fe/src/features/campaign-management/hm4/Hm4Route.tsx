import SiteLayout from "@/components/layout/SiteLayout";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import Hm4Page from "./Hm4Page";
import type { Hm4Dependencies } from "./contracts";
import { createSupabaseHm4Dependencies } from "./supabase-service";

const defaultDependencies = createSupabaseHm4Dependencies();

/** B inject quyền và header của phiên tại router chung; không tự bật mock trong production. */
export default function Hm4Route({
  dependencies,
  access,
  header,
}: {
  dependencies?: Hm4Dependencies;
  access?: Hm4Dependencies["access"];
  header?: SiteHeaderProps;
}) {
  const base = dependencies ?? defaultDependencies;
  const deps = access ? { ...base, access } : base;
  return (
    <SiteLayout surface {...header}>
      <Hm4Page dependencies={deps} />
    </SiteLayout>
  );
}
