import { afterEach, expect, test, vi } from "vitest";

import { api } from "@/api";
import { HttpError } from "@/api/http";
import { PATHS } from "@/constants/paths";
import { FIRST_TAB, pathOfTab } from "@/constants/tabs";
import { MOCK_ADMIN, MOCK_EMPLOYEE, mockSignIn, mockTokenOf } from "@/mocks/authMock";
import { useAuthStore } from "@/store/authStore";
import { currentUser, requireAdmin, requireUser } from "@/utils/auth";

afterEach(() => {
  vi.restoreAllMocks();
  useAuthStore.getState().signOut();
});

function locationOf(thrown: unknown) {
  return thrown instanceof Response ? thrown.headers.get("Location") : undefined;
}

test("토큰이 없으면 로그인한 사람이 없다", async () => {
  expect(await currentUser()).toBeUndefined();
});

test("토큰만 있으면 서버에 한 번 물어 사람을 기억한다", async () => {
  const me = vi.spyOn(api.auth, "me");
  mockSignIn(MOCK_EMPLOYEE.email);

  expect(await currentUser()).toEqual({ email: MOCK_EMPLOYEE.email, name: MOCK_EMPLOYEE.name, roles: MOCK_EMPLOYEE.roles });
  await currentUser();

  expect(me).toHaveBeenCalledTimes(1);
  expect(useAuthStore.getState().user?.name).toBe(MOCK_EMPLOYEE.name);
});

test("쓸 수 없는 토큰은 지우고 로그인하지 않은 것으로 본다", async () => {
  mockSignIn("nobody@officemate.test");

  expect(await currentUser()).toBeUndefined();
  expect(useAuthStore.getState().token).toBeUndefined();
});

test("서버에 닿지 못한 실패는 토큰을 지우지 않고 그대로 던진다", async () => {
  vi.spyOn(api.auth, "me").mockRejectedValueOnce(new HttpError(503));
  mockSignIn(MOCK_EMPLOYEE.email);

  await expect(currentUser()).rejects.toMatchObject({ status: 503 });
  expect(useAuthStore.getState().token).toBe(mockTokenOf(MOCK_EMPLOYEE.email));
});

test("로그인하지 않았으면 로그인 주소로 보내는 답을 던진다", async () => {
  expect(locationOf(await requireUser().catch((caught: unknown) => caught))).toBe(PATHS.login);
});

test("로그인했으면 그 사람을 돌려준다", async () => {
  mockSignIn(MOCK_EMPLOYEE.email);

  expect(await requireUser()).toMatchObject({ email: MOCK_EMPLOYEE.email });
});

test("관리자가 아니면 첫 탭으로 보내는 답을 던지고 관리자는 통과한다", async () => {
  mockSignIn(MOCK_EMPLOYEE.email);
  expect(locationOf(await requireAdmin().catch((caught: unknown) => caught))).toBe(pathOfTab(FIRST_TAB.id));

  mockSignIn(MOCK_ADMIN.email);
  expect(await requireAdmin()).toMatchObject({ email: MOCK_ADMIN.email });
});
