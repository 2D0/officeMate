import { Dialog } from "@base-ui/react/dialog";
import type { VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";

import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

export function Sheet(props: Dialog.Root.Props) {
  return <Dialog.Root {...props} />;
}

export interface SheetTriggerProps extends Omit<ComponentProps<typeof Dialog.Trigger>, "className">, VariantProps<typeof buttonVariants> {
  className?: string;
}

export function SheetTrigger({ className, tone, ...props }: SheetTriggerProps) {
  return <Dialog.Trigger data-slot="button" className={cn(buttonVariants({ tone }), className)} {...props} />;
}

export interface SheetCloseProps extends Omit<ComponentProps<typeof Dialog.Close>, "className">, VariantProps<typeof buttonVariants> {
  className?: string;
}

export function SheetClose({ className, tone, ...props }: SheetCloseProps) {
  return <Dialog.Close data-slot="button" className={cn(buttonVariants({ tone }), className)} {...props} />;
}

export interface SheetContentProps {
  title: string;
  note?: string;
  className?: string;
  children?: ReactNode;
}

export function SheetContent({ title, note, className, children }: SheetContentProps) {
  return (
    <Dialog.Portal>
      <Dialog.Backdrop
        data-slot="sheet-backdrop"
        className="fixed inset-0 z-40 bg-scrim transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0"
      />
      <Dialog.Popup
        data-slot="sheet"
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-dvh w-full max-w-page flex-col gap-between overflow-y-auto rounded-t-sheet bg-surface p-between pb-section text-ink transition-transform duration-300 data-ending-style:translate-y-full data-starting-style:translate-y-full",
          className,
        )}
      >
        <Dialog.Title className="text-title font-bold">{title}</Dialog.Title>
        {note !== undefined && <Dialog.Description className="text-body text-ink-soft">{note}</Dialog.Description>}
        {children}
      </Dialog.Popup>
    </Dialog.Portal>
  );
}
