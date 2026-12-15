import { Outlet, useLocation } from "react-router";

import { TabBar } from "@/components/layout/TabBar";
import { tabOfPath } from "@/constants/tabs";

export function RootLayout() {
  const tab = tabOfPath(useLocation().pathname);
  return (
    <>
      <Outlet />
      {tab !== undefined && <TabBar current={tab.id} />}
    </>
  );
}
