import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import type { ComponentProps } from "react";

import { cn } from "@/utils/cn";

export interface TabsProps extends Omit<ComponentProps<typeof TabsPrimitive.Root>, "className"> {
  className?: string;
}

export function Tabs({ className, ...props }: TabsProps) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn("flex w-full flex-col gap-between", className)} {...props} />;
}

export interface TabsListProps extends Omit<ComponentProps<typeof TabsPrimitive.List>, "className"> {
  className?: string;
}

export function TabsList({ className, ...props }: TabsListProps) {
  return <TabsPrimitive.List data-slot="tabs-list" className={cn("flex w-full gap-1 rounded-control bg-fill p-1", className)} {...props} />;
}

export interface TabsTabProps extends Omit<ComponentProps<typeof TabsPrimitive.Tab>, "className"> {
  className?: string;
}

export function TabsTab({ className, ...props }: TabsTabProps) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-tab"
      className={cn(
        "h-touch flex-1 cursor-pointer rounded-tag px-3 text-control font-bold whitespace-nowrap text-ink-soft select-none data-active:bg-surface data-active:text-ink",
        className,
      )}
      {...props}
    />
  );
}

export interface TabsPanelProps extends Omit<ComponentProps<typeof TabsPrimitive.Panel>, "className"> {
  className?: string;
}

export function TabsPanel({ className, ...props }: TabsPanelProps) {
  return <TabsPrimitive.Panel data-slot="tabs-panel" className={cn("flex w-full flex-col gap-between", className)} {...props} />;
}
