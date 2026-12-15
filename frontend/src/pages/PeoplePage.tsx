import { type LoaderFunctionArgs, useLoaderData } from "react-router";

import { api } from "@/api";
import { Screen, ScreenForm, ScreenTitle } from "@/components/layout/Screen";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { List, ListItem } from "@/components/ui/List";
import { Select } from "@/components/ui/Select";
import { TextField } from "@/components/ui/TextField";
import { COMMON, PEOPLE, TAB } from "@/constants/messages";
import { PATHS } from "@/constants/paths";
import { ALL_DEPARTMENTS, employeeSearchSchema } from "@/schemas/peopleSchema";
import { isAdmin, requireUser } from "@/utils/auth";
import { searchOf } from "@/utils/form";

export async function peopleLoader({ request }: Pick<LoaderFunctionArgs, "request">) {
  const user = await requireUser();
  const search = employeeSearchSchema.safeParse(searchOf(request)).data ?? employeeSearchSchema.parse({});
  const [departments, employees] = await Promise.all([api.people.departments(), api.people.employees(search)]);
  return { departments, employees, search, canManage: isAdmin(user) };
}

export function PeoplePage() {
  const { departments, employees, search, canManage } = useLoaderData<typeof peopleLoader>();
  const headEmails = departments.map((department) => department.headEmail);
  const selectedDepartment = search.departmentId === undefined ? ALL_DEPARTMENTS : String(search.departmentId);
  const departmentItems = [
    { value: ALL_DEPARTMENTS, label: PEOPLE.allDepartments },
    ...departments.map((department) => ({ value: String(department.id), label: department.name })),
  ];
  return (
    <Screen>
      <ScreenTitle>{TAB.people}</ScreenTitle>
      <ScreenForm method="get">
        <Select key={selectedDepartment} label={PEOPLE.department} name="department" items={departmentItems} defaultValue={selectedDepartment} />
        <TextField label={PEOPLE.name} name="name" defaultValue={search.name} />
        <Button type="submit" tone="tinted">
          {COMMON.search}
        </Button>
      </ScreenForm>
      {employees.length === 0 ? (
        <EmptyState title={PEOPLE.noEmployees} />
      ) : (
        <List>
          {employees.map((employee) => (
            <ListItem key={employee.email} title={employee.name} note={PEOPLE.employeeNote(employee.departmentName ?? PEOPLE.noDepartment, employee.email)}>
              {headEmails.includes(employee.email) && <Badge tone="brand">{PEOPLE.head}</Badge>}
            </ListItem>
          ))}
        </List>
      )}
      {canManage && <LinkButton to={PATHS.departments}>{PEOPLE.manage}</LinkButton>}
    </Screen>
  );
}
