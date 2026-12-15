import { afterEach, expect, test } from "vitest";

import { LOGIN } from "@/constants/messages";
import { MOCK_EMPLOYEE, mockTokenOf } from "@/mocks/authMock";
import { loginAction } from "@/pages/LoginPage";
import { useAuthStore } from "@/store/authStore";

function submitted(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) formData.set(name, value);
  return { request: new Request("http://localhost:3000/login", { method: "POST", body: formData }) };
}

afterEach(() => {
  useAuthStore.getState().signOut();
});

test("맞는 계정으로 로그인하면 토큰과 사람을 기억하고 첫 화면으로 보낸다", async () => {
  const result = await loginAction(submitted({ email: MOCK_EMPLOYEE.email, password: MOCK_EMPLOYEE.password }));

  expect(result instanceof Response && result.headers.get("Location")).toBe("/");
  expect(useAuthStore.getState()).toMatchObject({ token: mockTokenOf(MOCK_EMPLOYEE.email), user: { name: MOCK_EMPLOYEE.name } });
});

test("비밀번호가 틀리면 계정이 맞지 않는다는 글을 돌려준다", async () => {
  expect(await loginAction(submitted({ email: MOCK_EMPLOYEE.email, password: "wrong" }))).toBe(LOGIN.wrongAccount);
  expect(useAuthStore.getState().token).toBeUndefined();
});

test("이메일 모양이 아니거나 칸이 빠지면 서버에 묻지 않고 확인하라는 글을 돌려준다", async () => {
  expect(await loginAction(submitted({ email: "이메일아님", password: "1234" }))).toBe(LOGIN.checkInput);
  expect(await loginAction(submitted({ email: MOCK_EMPLOYEE.email }))).toBe(LOGIN.checkInput);
});
