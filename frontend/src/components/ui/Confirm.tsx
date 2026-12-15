import { useState } from "react";
import { Form } from "react-router";

import { Button, type ButtonProps } from "@/components/ui/Button";
import { HiddenFields } from "@/components/ui/HiddenFields";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/Sheet";

export interface ConfirmProps extends Pick<ButtonProps, "tone"> {
  trigger: string;
  title: string;
  note?: string;
  confirm: string;
  close: string;
  values: Record<string, string | number>;
}

export function Confirm({ trigger, title, note, confirm, close, values, tone }: ConfirmProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger tone={tone}>{trigger}</SheetTrigger>
      <SheetContent title={title} note={note}>
        <Form method="post" data-slot="confirm" className="flex w-full flex-col gap-between" onSubmit={() => setIsOpen(false)}>
          <HiddenFields values={values} />
          <Button type="submit" tone="solid">
            {confirm}
          </Button>
        </Form>
        <SheetClose>{close}</SheetClose>
      </SheetContent>
    </Sheet>
  );
}
