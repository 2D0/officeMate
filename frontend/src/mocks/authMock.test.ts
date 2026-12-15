import { afterEach, expect, test } from "vitest";

import { HttpError } from "@/api/http";
import { MOCK_ADMIN, MOCK_EMPLOYEE, createAuthMock, mockSignIn, mockTokenOf } from "@/mocks/authMock";
import { useAuthStore } from "@/store/authStore";

afterEach(() => {
  useAuthStore.getState().signOut();
});

test("맞는 계정은 토큰과 그 사람을 돌려주고 틀린 비밀번호는 401이다", async () => {
  const auth = createAuthMock();

  expect(await auth.signIn({ email: MOCK_ADMIN.email, password: MOCK_ADMIN.password })).toEqual({
    accessToken: mockTokenOf(MOCK_ADMIN.email),
    email: MOCK_ADMIN.email,
    name: MOCK_ADMIN.name,
    roles: MOCK_ADMIN.roles,
  });
  await expect(auth.signIn({ email: MOCK_EMPLOYEE.email, password: "wrong" })).rejects.toEqual(new HttpError(401));
});

test("가입한 계정으로 로그인할 수 있고 같은 이메일로는 다시 가입하지 못한다", async () => {
  const auth = createAuthMock();
  const newcomer = { name: "이신입", email: "new@officemate.test", password: "abcd" };

  await auth.signUp(newcomer);

  expect(await auth.signIn({ email: newcomer.email, password: newcomer.password })).toMatchObject({ name: newcomer.name, roles: ["ROLE_USER"] });
  await expect(auth.signUp(newcomer)).rejects.toEqual(new HttpError(409));
});

test("토큰의 주인을 내 정보로 돌려주고 이름을 고친다", async () => {
  const auth = createAuthMock();
  mockSignIn(MOCK_EMPLOYEE.email);

  expect(await auth.me()).toEqual({ email: MOCK_EMPLOYEE.email, name: MOCK_EMPLOYEE.name, roles: MOCK_EMPLOYEE.roles });
  expect(await auth.updateMe({ name: "김대리" })).toMatchObject({ name: "김대리" });
  expect((await auth.me()).name).toBe("김대리");
});

test("토큰이 없거나 모르는 사람의 토큰이면 401이다", async () => {
  const auth = createAuthMock();

  await expect(auth.me()).rejects.toEqual(new HttpError(401));
  mockSignIn("nobody@officemate.test");
  await expect(auth.me()).rejects.toEqual(new HttpError(401));
});
