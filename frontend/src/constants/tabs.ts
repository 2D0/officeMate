import * as z from "zod";

import type { TabIconName } from "@/components/layout/TabIcon";
import { TAB } from "@/constants/messages";

export const TABS = [
  { id: "leave", label: TAB.leave, icon: "calendar" },
  { id: "rooms", label: TAB.rooms, icon: "door" },
  { id: "people", label: TAB.people, icon: "people" },
  { id: "chat", label: TAB.chat, icon: "chat" },
  { id: "more", label: TAB.more, icon: "grid" },
] as const satisfies readonly { id: keyof typeof TAB; label: string; icon: TabIconName }[];

export const tabIdSchema = z.enum(TABS.map((tab) => tab.id));

export type TabId = z.infer<typeof tabIdSchema>;

export const FIRST_TAB = TABS[0];

export function findTab(name: unknown) {
  const parsed = tabIdSchema.safeParse(name);
  if (!parsed.success) return undefined;
  return TABS.find((tab) => tab.id === parsed.data);
}

export function pathOfTab(id: TabId) {
  return `/${id}`;
}

export function tabOfPath(pathname: string) {
  return findTab(pathname.split("/")[1]);
}
