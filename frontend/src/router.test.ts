import { createMemoryRouter, isRouteErrorResponse } from "react-router";
import { afterEach, expect, test, vi } from "vitest";

import { PATHS, pathOfDepartment } from "@/constants/paths";
import { FIRST_TAB, TABS, pathOfTab } from "@/constants/tabs";
import { MOCK_ADMIN, MOCK_EMPLOYEE, MOCK_LEAD, mockSignIn } from "@/mocks/authMock";
import { routes } from "@/router";
import { useAuthStore } from "@/store/authStore";

async function opened(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  await vi.waitFor(() => expect(router.state.initialized && router.state.navigation.state === "idle").toBe(true));
  return router;
}

function loaderDataOf(router: Awaited<ReturnType<typeof opened>>) {
  return router.state.loaderData[router.state.matches.at(-1)?.route.id ?? ""];
}

afterEach(() => {
  useAuthStore.getState().signOut();
});

test("로그인하지 않고 탭 주소를 열면 로그인 주소로 간다", async () => {
  expect((await opened("/leave")).state.location.pathname).toBe(PATHS.login);
});

test("로그인하지 않고 첫 주소를 열어도 로그인 주소로 간다", async () => {
  expect((await opened("/")).state.location.pathname).toBe(PATHS.login);
});

test("로그인한 사람이 첫 주소를 열면 첫 탭으로 가고 남은 연차를 받는다", async () => {
  mockSignIn(MOCK_EMPLOYEE.email);

  const router = await opened("/");

  expect(router.state.location.pathname).toBe(pathOfTab(FIRST_TAB.id));
  expect(loaderDataOf(router)).toMatchObject({ balance: { total: 15 }, pending: undefined });
});

test("없는 주소는 없는 화면으로 답한다", async () => {
  mockSignIn(MOCK_EMPLOYEE.email);

  expect((await opened("/nothing")).state.matches.at(-1)?.route.path).toBe("*");
});

test("없는 부서의 수정 주소는 404로 답한다", async () => {
  mockSignIn(MOCK_ADMIN.email);

  const [error] = Object.values((await opened(pathOfDepartment(999))).state.errors ?? {});

  expect(isRouteErrorResponse(error) && error.status).toBe(404);
});

test.each([PATHS.departments, PATHS.roomsManage, PATHS.documents])("관리자가 아닌 사람이 %s 를 열면 첫 탭으로 보낸다", async (path) => {
  mockSignIn(MOCK_EMPLOYEE.email);

  expect((await opened(path)).state.location.pathname).toBe(pathOfTab(FIRST_TAB.id));
});

test.each([PATHS.departments, PATHS.roomsManage, PATHS.documents])("관리자는 %s 를 연다", async (path) => {
  mockSignIn(MOCK_ADMIN.email);

  expect((await opened(path)).state.location.pathname).toBe(path);
});

test("부서장은 휴가 화면에서 승인 대기 목록을 받는다", async () => {
  mockSignIn(MOCK_LEAD.email);

  expect(loaderDataOf(await opened(PATHS.leave))).toMatchObject({ pending: [{ requesterName: MOCK_EMPLOYEE.name, status: "pending" }] });
});

test("휴가를 신청하면 휴가 목록으로 돌아가고 목록에 대기로 보인다", async () => {
  mockSignIn(MOCK_LEAD.email);
  const router = await opened(PATHS.leaveRequest);
  const formData = new FormData();
  formData.set("kind", "half");
  formData.set("startDate", "2026-12-30");

  await router.navigate(PATHS.leaveRequest, { formMethod: "post", formData });
  await vi.waitFor(() => expect(router.state.navigation.state).toBe("idle"));

  expect(router.state.location.pathname).toBe(PATHS.leave);
  expect(loaderDataOf(router)).toMatchObject({ mine: { items: [{ kind: "half", days: 0.5, startDate: "2026-12-30", status: "pending" }] } });
});

test("모든 탭 주소가 로그인한 사람에게 열린다", async () => {
  mockSignIn(MOCK_EMPLOYEE.email);

  for (const tab of TABS) expect((await opened(pathOfTab(tab.id))).state.errors).toBeNull();
});

test("로그인 화면에서 맞는 계정을 보내면 첫 탭으로 간다", async () => {
  const router = await opened(PATHS.login);
  const formData = new FormData();
  formData.set("email", MOCK_EMPLOYEE.email);
  formData.set("password", MOCK_EMPLOYEE.password);

  await router.navigate(PATHS.login, { formMethod: "post", formData });
  await vi.waitFor(() => expect(router.state.navigation.state).toBe("idle"));

  expect(router.state.location.pathname).toBe(pathOfTab(FIRST_TAB.id));
});

test("더보기에서 로그아웃을 보내면 토큰을 지우고 로그인 주소로 간다", async () => {
  mockSignIn(MOCK_EMPLOYEE.email);
  const router = await opened(PATHS.more);

  await router.navigate(PATHS.more, { formMethod: "post", formData: new FormData() });
  await vi.waitFor(() => expect(router.state.navigation.state).toBe("idle"));

  expect(router.state.location.pathname).toBe(PATHS.login);
  expect(useAuthStore.getState().token).toBeUndefined();
});
