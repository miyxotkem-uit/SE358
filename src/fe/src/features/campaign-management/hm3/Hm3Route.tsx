import SiteLayout from "@/components/layout/SiteLayout";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import Hm3Page from "./Hm3Page";
import type { Hm3Dependencies } from "./contracts";

/** Router chung inject service HTTP, quyền và header của phiên; demo được ghép riêng khi bật mock. */
export default function Hm3Route({
  dependencies,
  header,
}: {
  dependencies?: Hm3Dependencies;
  header?: SiteHeaderProps;
}) {
  const resolved = dependencies
    ? {
        ...dependencies,
        shiftsAvailable: dependencies.shiftsAvailable ?? true,
      }
    : undefined;
  return (
    <SiteLayout surface {...header}>
      <Hm3Page dependencies={resolved} />
    </SiteLayout>
  );
}
