import { afterEach, expect, test } from "vitest";

import { MOCK_ADMIN, MOCK_EMPLOYEE, MOCK_LEAD, mockSignIn } from "@/mocks/authMock";
import { MOCK_DEVELOPMENT } from "@/mocks/peopleMock";
import { peopleLoader } from "@/pages/PeoplePage";
import { useAuthStore } from "@/store/authStore";

function opened(search: string) {
  return { request: new Request(`http://localhost:3000/people${search}`) };
}

afterEach(() => {
  useAuthStore.getState().signOut();
});

test("주소의 부서와 이름으로 직원을 찾고 고른 값을 돌려준다", async () => {
  mockSignIn(MOCK_EMPLOYEE.email);

  const found = await peopleLoader(opened(`?department=${MOCK_DEVELOPMENT}&name=`));

  expect(found.employees.map((one) => one.email)).toEqual([MOCK_EMPLOYEE.email, MOCK_LEAD.email]);
  expect(found.search).toEqual({ departmentId: MOCK_DEVELOPMENT, name: "" });
  expect(found.canManage).toBe(false);
});

test("주소에 값이 없거나 모양이 틀리면 전체 직원을 준다", async () => {
  mockSignIn(MOCK_ADMIN.email);

  const everyone = await peopleLoader(opened(""));

  expect(everyone.employees).toHaveLength(4);
  expect(everyone.canManage).toBe(true);
  expect((await peopleLoader(opened("?department=개발"))).employees).toHaveLength(4);
});
