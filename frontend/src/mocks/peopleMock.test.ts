import { expect, test } from "vitest";

import { HttpError } from "@/api/http";
import { MOCK_EMPLOYEE, MOCK_LEAD } from "@/mocks/authMock";
import { MOCK_DEVELOPMENT, MOCK_GENERAL_AFFAIRS, MOCK_STAFF, createPeopleMock } from "@/mocks/peopleMock";

test("부서와 이름으로 직원을 찾는다", async () => {
  const people = createPeopleMock();

  expect((await people.employees({ departmentId: MOCK_DEVELOPMENT, name: "" })).map((one) => one.email)).toEqual([MOCK_EMPLOYEE.email, MOCK_LEAD.email]);
  expect((await people.employees({ departmentId: undefined, name: "대리" })).map((one) => one.email)).toEqual([MOCK_STAFF.email]);
  expect(await people.employees({ departmentId: MOCK_GENERAL_AFFAIRS, name: "" })).toEqual([]);
});

test("직원이 있는 부서는 지우지 못하고 빈 부서는 지운다", async () => {
  const people = createPeopleMock();

  await expect(people.removeDepartment(MOCK_DEVELOPMENT)).rejects.toEqual(new HttpError(409));
  await people.removeDepartment(MOCK_GENERAL_AFFAIRS);

  expect((await people.departments()).map((one) => one.id)).not.toContain(MOCK_GENERAL_AFFAIRS);
});

test("같은 이름의 부서는 더하지 못한다", async () => {
  const people = createPeopleMock();
  await people.addDepartment("기획팀");

  await expect(people.addDepartment("기획팀")).rejects.toEqual(new HttpError(409));
  expect((await people.departments()).filter((one) => one.name === "기획팀")).toHaveLength(1);
});

test("부서장은 그 부서의 직원 한 명으로만 정한다", async () => {
  const people = createPeopleMock();

  await expect(people.changeDepartment(MOCK_DEVELOPMENT, { name: "개발팀", headEmail: MOCK_STAFF.email })).rejects.toEqual(new HttpError(400));
  await people.changeDepartment(MOCK_DEVELOPMENT, { name: "개발1팀", headEmail: MOCK_EMPLOYEE.email });

  expect((await people.departments()).find((one) => one.id === MOCK_DEVELOPMENT)).toMatchObject({ name: "개발1팀", headEmail: MOCK_EMPLOYEE.email });
});
