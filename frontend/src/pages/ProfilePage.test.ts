import { afterEach, beforeEach, expect, test } from "vitest";

import { PROFILE } from "@/constants/messages";
import { PATHS } from "@/constants/paths";
import { MOCK_LEAD, mockSignIn } from "@/mocks/authMock";
import { profileAction } from "@/pages/ProfilePage";
import { useAuthStore } from "@/store/authStore";

function submitted(name: string) {
  const formData = new FormData();
  formData.set("name", name);
  return { request: new Request("http://localhost:3000/more/profile", { method: "POST", body: formData }) };
}

beforeEach(() => {
  mockSignIn(MOCK_LEAD.email);
});

afterEach(() => {
  useAuthStore.getState().signOut();
});

test("이름을 고치면 로그인한 사람의 이름이 바뀌고 더보기로 돌아간다", async () => {
  const result = await profileAction(submitted("최부장"));

  expect(result instanceof Response && result.headers.get("Location")).toBe(PATHS.more);
  expect(useAuthStore.getState().user).toMatchObject({ email: MOCK_LEAD.email, name: "최부장" });
});

test("빈 이름은 서버에 묻지 않고 확인하라는 글을 돌려준다", async () => {
  expect(await profileAction(submitted("   "))).toBe(PROFILE.checkName);
});
