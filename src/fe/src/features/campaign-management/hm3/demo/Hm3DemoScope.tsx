import { useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import type { SiteHeaderProps } from "@/components/layout/SiteHeader";
import { paths } from "@/routes/paths";
import { createHm3Demo, type DemoAccess } from "../demo-service";
import { HM3_DEMO_NOW } from "../fixtures";
import Hm3Preview from "./Hm3Preview";
import Hm4DemoScope from "../../hm4/demo/Hm4DemoScope";
import {
  createHm4DemoController,
  HM4_DEMO_CLOCKS,
} from "../../hm4/demo/service";

export interface Hm3DemoComposition {
  header: SiteHeaderProps;
  hm3: ReactNode;
  hm4: ReactNode;
}

/** Một runtime demo cho lần mở ứng dụng; không phải nguồn Auth của production. */
export default function Hm3DemoScope({
  children,
}: {
  children: (composition: Hm3DemoComposition) => ReactNode;
}) {
  const { pathname } = useLocation();
  const [scenario, setScenario] = useState("coordinator");
  const [clockMode, setClockMode] = useState("baseline");
  const [runtime] = useState(() => {
    const accessFor = (value: string, clockKey: string): DemoAccess => ({
      principalKey: `hm3-${value}-${clockKey}`,
      active: !["forbidden", "expired"].includes(value),
      canCreate: value === "coordinator" || value === "primary",
      campaignIds:
        value === "scoped"
          ? ["tra-vinh"]
          : ["can-gio", "tra-vinh", "mua-thi", "ben-tre"],
      readOnly: value === "readonly",
    });
    let access = accessFor("coordinator", "baseline");
    let clockInstant = HM3_DEMO_NOW;
    const holder: { hm3?: ReturnType<typeof createHm3Demo> } = {};
    const hm4 = createHm4DemoController({
      initialCampaignIds: [
        "can-gio",
        "tra-vinh",
        "thieu-noi-dung",
        "mua-thi",
        "ben-tre",
      ],
      onMutate: (snapshot) => {
        const target = holder.hm3?.data.campaigns.find(
          (row) => row.id === snapshot.campaign.id,
        );
        if (!target) return;
        target.status = snapshot.campaign.status;
        target.version = snapshot.campaign.version;
        target.shiftCount = snapshot.shifts.length;
      },
    });
    const syncToHm4 = (
      campaignId: string,
      data: ReturnType<typeof createHm3Demo>["data"],
      bumpRevision: boolean,
    ) => {
      const campaign = data.campaigns.find((row) => row.id === campaignId);
      if (!campaign) return;
      hm4.grantCampaign(campaign.id);
      hm4.control.syncCampaign(
        {
          ...campaign,
          activities: data.activities
            .filter((act) => act.campaignId === campaign.id)
            .map((act) => ({ id: act.id, name: act.name })),
        },
        { bumpRevision },
      );
    };
    const hm3 = createHm3Demo({
      clock: { now: () => clockInstant },
      getAccess: () => access,
      onMutate: (campaignId, data) => syncToHm4(campaignId, data, true),
    });
    holder.hm3 = hm3;
    // Đồng bộ mua-thi, ben-tre và hoạt động lop-hoc của tra-vinh sang HM4 lúc khởi tạo.
    syncToHm4("mua-thi", hm3.data, false);
    syncToHm4("ben-tre", hm3.data, false);
    const traVinhHm3 = hm3.data.campaigns.find((row) => row.id === "tra-vinh");
    if (traVinhHm3) {
      hm4.control.syncCampaign({
        ...traVinhHm3,
        activities: hm3.data.activities
          .filter((act) => act.campaignId === "tra-vinh")
          .map((act) => ({ id: act.id, name: act.name })),
      });
    }
    return {
      hm3,
      hm4,
      setContext(nextScenario: string, nextClock: string) {
        access = accessFor(nextScenario, nextClock);
        clockInstant =
          nextClock === "baseline"
            ? HM3_DEMO_NOW
            : (HM4_DEMO_CLOCKS[nextClock] ?? HM3_DEMO_NOW);
        hm4.setScenario(nextScenario);
        hm4.setClock(nextClock);
      },
    };
  });
  const handleScenarioChange = (value: string) => {
    runtime.setContext(value, clockMode);
    setScenario(value);
  };
  const handleClockChange = (value: string) => {
    runtime.setContext(scenario, value);
    setClockMode(value);
  };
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
        runtime={runtime.hm3}
        scenario={scenario}
        onScenarioChange={handleScenarioChange}
        header={header}
        dependencies={{
          listTitle,
          service: runtime.hm3.service,
          shiftService: runtime.hm4.service,
          access: {
            principalKey: `hm3-${scenario}-${clockMode}`,
            state: accessState,
            canCreate: scenario === "coordinator" || isPrimary,
          },
          shiftsAvailable: true,
        }}
      />
    ),
    hm4: (
      <Hm4DemoScope
        controller={runtime.hm4}
        scenario={scenario}
        onScenarioChange={handleScenarioChange}
        clockMode={clockMode}
        onClockModeChange={handleClockChange}
      >
        {(composition) => composition.hm4}
      </Hm4DemoScope>
    ),
  });
}
