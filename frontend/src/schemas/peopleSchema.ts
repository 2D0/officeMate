import * as z from "zod";

export const departmentSchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  headEmail: z.email().nullable(),
  memberCount: z.number(),
});

export type Department = z.infer<typeof departmentSchema>;

export const employeeSchema = z.object({
  email: z.email(),
  name: z.string().min(1),
  departmentId: z.number().nullable(),
  departmentName: z.string().nullable(),
});

export type Employee = z.infer<typeof employeeSchema>;

export const ALL_DEPARTMENTS = "all";

export const NO_HEAD = "none";

export const employeeSearchSchema = z
  .object({ department: z.union([z.literal(ALL_DEPARTMENTS), z.coerce.number()]).default(ALL_DEPARTMENTS), name: z.string().trim().default("") })
  .transform((search) => ({ departmentId: search.department === ALL_DEPARTMENTS ? undefined : search.department, name: search.name }));

export type EmployeeSearch = z.infer<typeof employeeSearchSchema>;

export const departmentNameSchema = z.object({ name: z.string().trim().min(1) });

export const departmentChangeSchema = z
  .object({ name: z.string().trim().min(1), head: z.union([z.literal(NO_HEAD), z.email()]) })
  .transform((change) => ({ name: change.name, headEmail: change.head === NO_HEAD ? null : change.head }));

export type DepartmentChange = z.infer<typeof departmentChangeSchema>;
