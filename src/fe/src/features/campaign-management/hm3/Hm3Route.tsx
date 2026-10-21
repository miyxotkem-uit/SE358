import SiteLayout from "@/components/layout/SiteLayout";
import { paths } from "@/routes/paths";
import Hm3Page from "./Hm3Page";
import type { Hm3Dependencies } from "./contracts";

/** Composition production chờ dependencies thật; demo được ghép riêng ở AppRoutes. */
export default function Hm3Route({
  dependencies,
}: {
  dependencies?: Hm3Dependencies;
}) {
  return (
    <SiteLayout
      surface
      navigation={[{ id: "public", label: "Chiến dịch", to: paths.campaigns }]}
      loginTo={paths.login}
    >
      <Hm3Page dependencies={dependencies} />
    </SiteLayout>
  );
}
