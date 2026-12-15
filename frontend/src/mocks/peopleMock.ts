import { HttpError } from "@/api/http";
import type { PeopleApi } from "@/api/peopleApi";
import { MOCK_ADMIN, MOCK_EMPLOYEE, MOCK_LEAD } from "@/mocks/authMock";

interface MockDepartment {
  id: number;
  name: string;
  headEmail: string | null;
}

export const MOCK_DEVELOPMENT = 1;

export const MOCK_HUMAN_RESOURCES = 2;

export const MOCK_GENERAL_AFFAIRS = 3;

export const MOCK_STAFF = { email: "staff@officemate.test", name: "이대리" };

export function createPeopleMock() {
  const departments = new Array<MockDepartment>(
    { id: MOCK_DEVELOPMENT, name: "개발팀", headEmail: MOCK_LEAD.email },
    { id: MOCK_HUMAN_RESOURCES, name: "인사팀", headEmail: MOCK_ADMIN.email },
    { id: MOCK_GENERAL_AFFAIRS, name: "총무팀", headEmail: null },
  );
  const members = [
    { email: MOCK_EMPLOYEE.email, name: MOCK_EMPLOYEE.name, departmentId: MOCK_DEVELOPMENT },
    { email: MOCK_LEAD.email, name: MOCK_LEAD.name, departmentId: MOCK_DEVELOPMENT },
    { email: MOCK_ADMIN.email, name: MOCK_ADMIN.name, departmentId: MOCK_HUMAN_RESOURCES },
    { email: MOCK_STAFF.email, name: MOCK_STAFF.name, departmentId: MOCK_HUMAN_RESOURCES },
  ];
  const departmentOf = (id: number) => {
    const department = departments.find((one) => one.id === id);
    if (department === undefined) throw new HttpError(404);
    return department;
  };
  const membersOf = (id: number) => members.filter((member) => member.departmentId === id);
  return {
    async departments() {
      return departments.map((department) => ({
        id: department.id,
        name: department.name,
        headEmail: department.headEmail,
        memberCount: membersOf(department.id).length,
      }));
    },
    async employees({ departmentId, name }) {
      return members
        .filter((member) => departmentId === undefined || member.departmentId === departmentId)
        .filter((member) => member.name.includes(name))
        .map((member) => ({
          email: member.email,
          name: member.name,
          departmentId: member.departmentId,
          departmentName: departmentOf(member.departmentId).name,
        }));
    },
    async addDepartment(name) {
      if (departments.some((department) => department.name === name)) throw new HttpError(409);
      departments.push({ id: Math.max(0, ...departments.map((department) => department.id)) + 1, name, headEmail: null });
    },
    async changeDepartment(id, { name, headEmail }) {
      const department = departmentOf(id);
      if (headEmail !== null && !membersOf(id).some((member) => member.email === headEmail)) throw new HttpError(400);
      department.name = name;
      department.headEmail = headEmail;
    },
    async removeDepartment(id) {
      const department = departmentOf(id);
      if (membersOf(id).length > 0) throw new HttpError(409);
      departments.splice(departments.indexOf(department), 1);
    },
  } satisfies PeopleApi;
}
