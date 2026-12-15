import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/utils/cn";

const GAP_BELOW_TRIGGER = 8;

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<SelectPrimitive.Root.Props<string>, "items" | "multiple" | "children"> {
  label: string;
  items: readonly SelectOption[];
  placeholder?: string;
  className?: string;
}

export function Select({ label, items, placeholder, className, ...props }: SelectProps) {
  return (
    <SelectPrimitive.Root items={items} {...props}>
      <div data-slot="select" className="flex w-full flex-col gap-inner">
        <SelectPrimitive.Label className="text-label font-semibold">{label}</SelectPrimitive.Label>
        <SelectPrimitive.Trigger
          className={cn(
            "flex h-control w-full cursor-pointer items-center justify-between gap-inner rounded-control border border-ink-soft bg-surface px-4 text-body text-ink select-none",
            className,
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} className="truncate data-placeholder:text-ink-soft" />
          <SelectPrimitive.Icon className="shrink-0 text-ink-soft">
            <ChevronDown aria-hidden="true" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
      </div>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner sideOffset={GAP_BELOW_TRIGGER} alignItemWithTrigger={false} className="z-50">
          <SelectPrimitive.Popup data-slot="select-popup" className="overflow-y-auto rounded-card border border-line bg-surface p-1 text-ink shadow-lg">
            <SelectPrimitive.List>
              {items.map((item) => (
                <SelectPrimitive.Item
                  key={item.value}
                  value={item.value}
                  className="flex min-h-touch cursor-pointer items-center justify-between gap-inner rounded-control px-3 text-body select-none data-highlighted:bg-fill"
                >
                  <SelectPrimitive.ItemText>{item.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="shrink-0 text-brand-ink">
                    <Check aria-hidden="true" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
