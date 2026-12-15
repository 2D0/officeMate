import { expect, test } from "vitest";

import { SIGNUP } from "@/constants/messages";
import { JOINED_PATH } from "@/constants/paths";
import { MOCK_EMPLOYEE } from "@/mocks/authMock";
import { signupAction } from "@/pages/SignupPage";

function submitted(fields: Record<string, string>) {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) formData.set(name, value);
  return { request: new Request("http://localhost:3000/signup", { method: "POST", body: formData }) };
}

test("가입하면 가입했다는 안내가 있는 로그인 주소로 보낸다", async () => {
  const result = await signupAction(submitted({ name: "최신입", email: "action-new@officemate.test", password: "abcd" }));

  expect(result instanceof Response && result.headers.get("Location")).toBe(JOINED_PATH);
});

test("이미 있는 이메일로 가입하면 이미 가입했다는 글을 돌려준다", async () => {
  expect(await signupAction(submitted({ name: "김직원", email: MOCK_EMPLOYEE.email, password: "abcd" }))).toBe(SIGNUP.taken);
});

test("비밀번호가 짧으면 확인하라는 글을 돌려준다", async () => {
  expect(await signupAction(submitted({ name: "최신입", email: "short@officemate.test", password: "abc" }))).toBe(SIGNUP.checkInput);
});
