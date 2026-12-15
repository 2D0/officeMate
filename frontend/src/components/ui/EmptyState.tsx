import type { ComponentProps } from "react";

import { cn } from "@/utils/cn";

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  title: string;
  note?: string;
}

export function EmptyState({ title, note, className, children, ...props }: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn("flex w-full flex-col items-center gap-inner rounded-card bg-surface px-4 py-section text-center", className)}
      {...props}
    >
      <p className="text-title font-bold">{title}</p>
      {note !== undefined && <p className="text-body text-ink-soft">{note}</p>}
      {children}
    </div>
  );
}
