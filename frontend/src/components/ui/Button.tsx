import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { Link, type LinkProps } from "react-router";

import { cn } from "@/utils/cn";

export const buttonVariants = cva(
  "inline-flex h-control min-w-touch shrink-0 cursor-pointer items-center justify-center gap-inner rounded-control px-5 text-control font-bold whitespace-nowrap select-none transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: { tone: { plain: "bg-fill text-ink", tinted: "bg-brand-soft text-brand-ink", solid: "bg-brand text-on-solid" } },
    defaultVariants: { tone: "plain" },
  },
);

export interface ButtonProps extends ComponentProps<"button">, VariantProps<typeof buttonVariants> {}

export function Button({ className, tone, ...props }: ButtonProps) {
  return <button data-slot="button" className={cn(buttonVariants({ tone }), className)} {...props} />;
}

export interface LinkButtonProps extends LinkProps, VariantProps<typeof buttonVariants> {}

export function LinkButton({ className, tone, ...props }: LinkButtonProps) {
  return <Link data-slot="button" className={cn(buttonVariants({ tone }), className)} {...props} />;
}
