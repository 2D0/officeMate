import { type ActionFunctionArgs, type LoaderFunctionArgs, data, redirect, useActionData, useLoaderData } from "react-router";
import * as z from "zod";

import { api } from "@/api";
import { Screen, ScreenForm, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Button, LinkButton } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { COMMON, PEOPLE } from "@/constants/messages";
import { PATHS } from "@/constants/paths";
import { NO_HEAD, departmentChangeSchema } from "@/schemas/peopleSchema";
import { requireAdmin } from "@/utils/auth";
import { fieldsOf } from "@/utils/form";
import { problemOf } from "@/utils/problem";

const departmentParamsSchema = z.object({ id: z.coerce.number() });

export async function departmentEditLoader({ params }: Pick<LoaderFunctionArgs, "params">) {
  await requireAdmin();
  const id = departmentParamsSchema.safeParse(params).data?.id;
  const department = (await api.people.departments()).find((one) => one.id === id);
  if (department === undefined) throw data(null, { status: 404 });
  return { department, members: await api.people.employees({ departmentId: department.id, name: "" }) };
}

export async function departmentEditAction({ request, params }: Pick<ActionFunctionArgs, "request" | "params">) {
  await requireAdmin();
  const { id } = departmentParamsSchema.parse(params);
  const change = departmentChangeSchema.safeParse(await fieldsOf(request));
  if (!change.success) return PEOPLE.checkName;
  const problem = await problemOf(api.people.changeDepartment(id, change.data), { fallback: PEOPLE.failed });
  return problem ?? redirect(PATHS.departments);
}

export function DepartmentEditPage() {
  const { department, members } = useLoaderData<typeof departmentEditLoader>();
  const problem = useActionData<typeof departmentEditAction>();
  const headItems = [{ value: NO_HEAD, label: PEOPLE.noHead }, ...members.map((member) => ({ value: member.email, label: member.name }))];
  return (
    <Screen>
      <ScreenTitle>{department.name}</ScreenTitle>
      {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
      <ScreenForm>
        <TextField label={PEOPLE.departmentName} name="name" defaultValue={department.name} required />
        <Select label={PEOPLE.head} name="head" items={headItems} defaultValue={department.headEmail ?? NO_HEAD} />
        <Button type="submit" tone="solid">
          {COMMON.save}
        </Button>
        <LinkButton to={PATHS.departments}>{COMMON.back}</LinkButton>
      </ScreenForm>
    </Screen>
  );
}
