import SiteLayout from "@/components/layout/SiteLayout";
import { paths } from "@/routes/paths";
import Hm4Page from "./Hm4Page";
import type { Hm4Dependencies } from "./contracts";
import { createSupabaseHm4Dependencies } from "./supabase-service";

const defaultDependencies = createSupabaseHm4Dependencies();

/** B inject dependencies thật tại router chung; không tự bật mock trong production. */
export default function Hm4Route({
  dependencies,
}: {
  dependencies?: Hm4Dependencies;
}) {
  const deps = dependencies ?? defaultDependencies;
  return (
    <SiteLayout
      surface
      navigation={[{ id: "public", label: "Chiến dịch", to: paths.campaigns }]}
      loginTo={paths.login}
    >
      <Hm4Page dependencies={deps} />
    </SiteLayout>
  );
}
