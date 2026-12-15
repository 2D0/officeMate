import { Field } from "@base-ui/react/field";
import type { ComponentProps } from "react";

import { cn } from "@/utils/cn";

export interface TextFieldProps extends Omit<ComponentProps<typeof Field.Control>, "className"> {
  label: string;
  className?: string;
}

export function TextField({ label, className, ...props }: TextFieldProps) {
  return (
    <Field.Root data-slot="text-field" className="flex w-full flex-col gap-inner">
      <Field.Label className="text-label font-semibold">{label}</Field.Label>
      <Field.Control
        className={cn(
          "h-control w-full rounded-control border border-ink-soft bg-surface px-4 text-body text-ink file:h-full file:cursor-pointer file:border-0 file:bg-transparent file:pr-3 file:font-semibold file:text-ink",
          className,
        )}
        {...props}
      />
    </Field.Root>
  );
}
