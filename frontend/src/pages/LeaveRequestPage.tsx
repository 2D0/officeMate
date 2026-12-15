import { type ActionFunctionArgs, redirect, useActionData, useNavigation } from "react-router";

import { api } from "@/api";
import { Screen, ScreenForm, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Button, LinkButton } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { COMMON, LEAVE } from "@/constants/messages";
import { PATHS } from "@/constants/paths";
import { LEAVE_KINDS, REASON_LONGEST, newLeaveSchema } from "@/schemas/leaveSchema";
import { requireUser } from "@/utils/auth";
import { fieldsOf } from "@/utils/form";
import { problemOf } from "@/utils/problem";

export async function leaveRequestLoader() {
  await requireUser();
  return null;
}

export async function leaveRequestAction({ request }: Pick<ActionFunctionArgs, "request">) {
  await requireUser();
  const leave = newLeaveSchema.safeParse(await fieldsOf(request));
  if (!leave.success) return LEAVE.checkInput;
  const problem = await problemOf(api.leave.request(leave.data), {
    fallback: LEAVE.failed,
    byStatus: { 409: LEAVE.overlap, 422: LEAVE.overBalance },
  });
  return problem ?? redirect(PATHS.leave);
}

const KIND_ITEMS = LEAVE_KINDS.map((kind) => ({ value: kind, label: LEAVE.kind[kind] }));

export function LeaveRequestPage() {
  const problem = useActionData<typeof leaveRequestAction>();
  const isSubmitting = useNavigation().state === "submitting";
  return (
    <Screen>
      <ScreenTitle>{LEAVE.request}</ScreenTitle>
      <ScreenForm>
        {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
        <Select label={LEAVE.kindLabel} name="kind" items={KIND_ITEMS} defaultValue={LEAVE_KINDS[0]} />
        <TextField label={LEAVE.startDate} name="startDate" type="date" required />
        <TextField label={LEAVE.endDate} name="endDate" type="date" />
        <TextField label={LEAVE.reason} name="reason" maxLength={REASON_LONGEST} />
        <Button type="submit" tone="solid" disabled={isSubmitting}>
          {LEAVE.submit}
        </Button>
        <LinkButton to={PATHS.leave}>{COMMON.back}</LinkButton>
      </ScreenForm>
    </Screen>
  );
}
