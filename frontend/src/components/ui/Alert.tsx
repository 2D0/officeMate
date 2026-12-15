import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/utils/cn";

export const alertVariants = cva("flex w-full flex-wrap items-center justify-between gap-between rounded-card p-between font-semibold", {
  variants: {
    tone: {
      plain: "bg-surface text-ink",
      ok: "bg-ok-soft text-ok-ink",
      wait: "bg-wait-soft text-wait-ink",
      danger: "bg-danger-soft text-danger-ink",
    },
  },
  defaultVariants: { tone: "plain" },
});

export interface AlertProps extends ComponentProps<"div">, VariantProps<typeof alertVariants> {}

export function Alert({ className, tone, ...props }: AlertProps) {
  return <div data-slot="alert" role={tone === "danger" ? "alert" : "status"} className={cn(alertVariants({ tone }), className)} {...props} />;
}
