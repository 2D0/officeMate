import { Children, type ComponentProps } from "react";

import { cn } from "@/utils/cn";

export function List({ className, ...props }: ComponentProps<"ul">) {
  return <ul data-slot="list" className={cn("flex w-full flex-col gap-inner", className)} {...props} />;
}

export interface ListItemProps extends Omit<ComponentProps<"li">, "title"> {
  title: string;
  note?: string;
}

export function ListItem({ title, note, className, children, ...props }: ListItemProps) {
  return (
    <li
      data-slot="list-item"
      className={cn("flex w-full flex-wrap items-center justify-between gap-inner rounded-card bg-surface p-between", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-col">
        <p className="text-body font-bold">{title}</p>
        {note !== undefined && <p className="text-label text-ink-soft">{note}</p>}
      </div>
      {Children.toArray(children).length > 0 && <div className="flex flex-wrap items-center gap-inner">{children}</div>}
    </li>
  );
}
