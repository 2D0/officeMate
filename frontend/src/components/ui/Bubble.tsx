import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/utils/cn";

export function BubbleList({ className, ...props }: ComponentProps<"ol">) {
  return <ol data-slot="bubble-list" className={cn("flex w-full flex-col gap-inner", className)} {...props} />;
}

export const bubbleVariants = cva("max-w-full rounded-card px-4 py-3 text-body whitespace-pre-wrap", {
  variants: { side: { mine: "self-end bg-brand-soft text-brand-ink", theirs: "self-start bg-surface text-ink" } },
  defaultVariants: { side: "theirs" },
});

export interface BubbleProps extends ComponentProps<"li">, VariantProps<typeof bubbleVariants> {}

export function Bubble({ className, side, ...props }: BubbleProps) {
  return <li data-slot="bubble" className={cn(bubbleVariants({ side }), className)} {...props} />;
}
