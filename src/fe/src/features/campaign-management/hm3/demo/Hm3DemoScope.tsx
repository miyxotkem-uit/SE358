import { useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import { createFixedClock } from "@/contracts/ports";
import { paths } from "@/routes/paths";
import { createHm3Demo, type DemoAccess } from "../demo-service";
import { HM3_DEMO_NOW } from "../fixtures";
import Hm3Preview from "./Hm3Preview";

export interface Hm3DemoComposition {
  header: SiteHeaderProps;
  hm3: ReactNode;
}

/** Một runtime demo cho lần mở ứng dụng; không phải nguồn Auth của production. */
export default function Hm3DemoScope({
  children,
}: {
  children: (composition: Hm3DemoComposition) => ReactNode;
}) {
  const { pathname } = useLocation();
  const [scenario, setScenario] = useState("coordinator");
  const [runtime] = useState(() => {
    const accessFor = (value: string): DemoAccess => ({
      principalKey: `hm3-${value}`,
      active: !["forbidden", "expired"].includes(value),
      canCreate: value === "coordinator" || value === "primary",
      campaignIds:
        value === "scoped"
          ? ["tra-vinh"]
          : ["can-gio", "tra-vinh", "mua-thi", "ben-tre"],
      readOnly: value === "readonly",
    });
    let access = accessFor("coordinator");
    return {
      ...createHm3Demo({
        clock: createFixedClock(HM3_DEMO_NOW),
        getAccess: () => access,
      }),
      setScenario(value: string) {
        access = accessFor(value);
      },
    };
  });
  const isPrimary = scenario === "primary";
  const accessState =
    scenario === "expired"
      ? "expired"
      : scenario === "forbidden"
        ? "forbidden"
        : "ready";
  const listTitle = isPrimary ? "Chiến dịch quản lý" : "Chiến dịch được giao";
  const header: SiteHeaderProps = {
    session:
      accessState === "ready"
        ? {
            status: "active",
            displayName: "N02-C Demo",
            roleLabel: isPrimary ? "Điều phối viên chính" : "Điều phối viên",
          }
        : { status: accessState },
    loginTo: paths.login,
    navigation: [
      { id: "home", label: "Trang chủ", to: paths.home, end: true },
      { id: "public", label: "Chiến dịch", to: paths.campaigns },
      {
        id: "management",
        label: listTitle,
        to: paths.coordinatorCampaigns,
        active:
          pathname === paths.coordinatorCampaigns ||
          pathname.startsWith(paths.coordinatorCampaigns + "/"),
      },
      ...(isPrimary
        ? [
            {
              id: "permissions",
              label: "Quản trị điều phối",
              to: paths.permissions,
              active: pathname === paths.permissions,
            },
          ]
        : []),
    ],
  };
  return children({
    header,
    hm3: (
      <Hm3Preview
        runtime={runtime}
        scenario={scenario}
        onScenarioChange={(value) => {
          runtime.setScenario(value);
          setScenario(value);
        }}
        header={header}
        dependencies={{
          listTitle,
          service: runtime.service,
          access: {
            principalKey: `hm3-${scenario}`,
            state: accessState,
            canCreate: scenario === "coordinator" || isPrimary,
          },
          shiftsAvailable: true,
        }}
      />
    ),
  });
}
