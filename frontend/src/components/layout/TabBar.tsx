import { Link } from "react-router";

import { TabIcon } from "@/components/layout/TabIcon";
import { TAB_BAR_LABEL } from "@/constants/messages";
import { TABS, type TabId, pathOfTab } from "@/constants/tabs";

export function TabBar({ current }: { current: TabId }) {
  return (
    <nav data-slot="tab-bar" aria-label={TAB_BAR_LABEL} data-current={TABS.findIndex((tab) => tab.id === current)}>
      <span data-slot="tab-lens" aria-hidden="true" />
      {TABS.map((tab) => (
        <Link key={tab.id} to={pathOfTab(tab.id)} aria-current={tab.id === current ? "page" : undefined}>
          <TabIcon name={tab.icon} />
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
