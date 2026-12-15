import { type ActionFunctionArgs, useActionData, useLoaderData } from "react-router";
import * as z from "zod";

import { api } from "@/api";
import { Screen, ScreenForm, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Button, LinkButton } from "@/components/ui/Button";
import { Confirm } from "@/components/ui/Confirm";
import { HiddenFields } from "@/components/ui/HiddenFields";
import { List, ListItem } from "@/components/ui/List";
import { TextField } from "@/components/ui/TextField";
import { COMMON, PEOPLE } from "@/constants/messages";
import { PATHS, pathOfDepartment } from "@/constants/paths";
import { departmentNameSchema } from "@/schemas/peopleSchema";
import { requireAdmin } from "@/utils/auth";
import { fieldsOf } from "@/utils/form";
import { problemOf } from "@/utils/problem";

export async function departmentsLoader() {
  await requireAdmin();
  return { departments: await api.people.departments() };
}

const departmentsActionSchema = z.discriminatedUnion("intent", [
  departmentNameSchema.extend({ intent: z.literal("add") }),
  z.object({ intent: z.literal("remove"), id: z.coerce.number() }),
]);

export async function departmentsAction({ request }: Pick<ActionFunctionArgs, "request">) {
  await requireAdmin();
  const form = departmentsActionSchema.safeParse(await fieldsOf(request));
  if (!form.success) return PEOPLE.checkName;
  if (form.data.intent === "add") {
    return (await problemOf(api.people.addDepartment(form.data.name), { fallback: PEOPLE.failed, byStatus: { 409: PEOPLE.nameTaken } })) ?? null;
  }
  return (await problemOf(api.people.removeDepartment(form.data.id), { fallback: PEOPLE.failed, byStatus: { 409: PEOPLE.hasMembers } })) ?? null;
}

export function DepartmentsPage() {
  const { departments } = useLoaderData<typeof departmentsLoader>();
  const problem = useActionData<typeof departmentsAction>();
  return (
    <Screen>
      <ScreenTitle>{PEOPLE.manage}</ScreenTitle>
      {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
      <ScreenForm key={departments.length}>
        <HiddenFields values={{ intent: "add" }} />
        <TextField label={PEOPLE.newName} name="name" required />
        <Button type="submit" tone="tinted">
          {COMMON.add}
        </Button>
      </ScreenForm>
      <List>
        {departments.map((department) => (
          <ListItem key={department.id} title={department.name} note={PEOPLE.memberCount(department.memberCount)}>
            <LinkButton to={pathOfDepartment(department.id)}>{COMMON.edit}</LinkButton>
            <Confirm
              trigger={COMMON.remove}
              title={PEOPLE.removeTitle(department.name)}
              confirm={COMMON.remove}
              close={COMMON.close}
              values={{ intent: "remove", id: department.id }}
            />
          </ListItem>
        ))}
      </List>
      <LinkButton to={PATHS.people}>{COMMON.back}</LinkButton>
    </Screen>
  );
}
