import type { ReactNode } from "react";
import { Form, type FormProps } from "react-router";

import { cn } from "@/utils/cn";

export function Screen({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto max-w-page px-4 pt-3 pb-above-tab-bar">
      <section className="flex flex-col items-start gap-between">{children}</section>
    </main>
  );
}

export function ScreenTitle({ children }: { children: ReactNode }) {
  return (
    <header>
      <h1 className="text-display font-extrabold tracking-tight">{children}</h1>
    </header>
  );
}

export function ScreenNote({ children }: { children: ReactNode }) {
  return <p className="text-body text-ink-soft">{children}</p>;
}

export function ScreenForm({ className, ...props }: FormProps) {
  return <Form method="post" className={cn("flex w-full flex-col gap-between", className)} {...props} />;
}
