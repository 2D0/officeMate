import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/utils/cn";

export const badgeVariants = cva("inline-flex shrink-0 items-center rounded-tag px-2 py-1 text-caption font-bold whitespace-nowrap", {
  variants: {
    tone: {
      plain: "bg-fill text-ink",
      brand: "bg-brand-soft text-brand-ink",
      wait: "bg-wait-soft text-wait-ink",
      ok: "bg-ok-soft text-ok-ink",
      danger: "bg-danger-soft text-danger-ink",
    },
  },
  defaultVariants: { tone: "plain" },
});

export interface BadgeProps extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span data-slot="badge" className={cn(badgeVariants({ tone }), className)} {...props} />;
}
