import SiteLayout from "@/components/layout/SiteLayout";
import { paths } from "@/routes/paths";
import Hm3Page from "./Hm3Page";
import type { Hm3Dependencies } from "./contracts";
import { createSupabaseHm3Service } from "./supabase-service";

const defaultHm3Dependencies: Hm3Dependencies = {
  service: createSupabaseHm3Service(),
  access: {
    principalKey: "a0000000-0000-0000-0000-000000000001",
    state: "ready",
    canCreate: true,
  },
  shiftsAvailable: true,
};

/** Composition kết nối Supabase trực tiếp; demo được ghép riêng khi bật mock. */
export default function Hm3Route({
  dependencies,
}: {
  dependencies?: Hm3Dependencies;
}) {
  const activeDeps: Hm3Dependencies = dependencies ?? defaultHm3Dependencies;

  return (
    <SiteLayout
      surface
      navigation={[{ id: "public", label: "Chiến dịch", to: paths.campaigns }]}
      loginTo={paths.login}
    >
      <Hm3Page dependencies={activeDeps} />
    </SiteLayout>
  );
}
