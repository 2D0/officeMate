import * as z from "zod";

import { requestJson, requestNothing } from "@/api/http";
import { type DepartmentChange, type EmployeeSearch, departmentSchema, employeeSchema } from "@/schemas/peopleSchema";

export const peopleApi = {
  departments: () => requestJson("/api/departments", z.array(departmentSchema)),
  employees: ({ departmentId, name }: EmployeeSearch) =>
    requestJson("/api/users", z.array(employeeSchema), { query: { departmentId, name: name === "" ? undefined : name } }),
  addDepartment: (name: string) => requestNothing("/api/departments", { method: "POST", body: { name } }),
  changeDepartment: (id: number, change: DepartmentChange) => requestNothing(`/api/departments/${id}`, { method: "PUT", body: change }),
  removeDepartment: (id: number) => requestNothing(`/api/departments/${id}`, { method: "DELETE" }),
};

export type PeopleApi = typeof peopleApi;
