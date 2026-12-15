import { afterEach, expect, test } from "vitest";

import { MOCK_EMPLOYEE } from "@/mocks/authMock";
import { useAuthStore } from "@/store/authStore";

const SAVED_KEY = "officemate.auth";

const USER = { email: MOCK_EMPLOYEE.email, name: MOCK_EMPLOYEE.name, roles: MOCK_EMPLOYEE.roles };

afterEach(() => {
  useAuthStore.getState().signOut();
});

test("로그인하면 토큰과 사람을 기억하고 토큰만 localStorage에 남긴다", () => {
  useAuthStore.getState().signIn("abc", USER);

  expect(useAuthStore.getState()).toMatchObject({ token: "abc", user: USER });
  expect(JSON.parse(localStorage.getItem(SAVED_KEY) ?? "{}")).toMatchObject({ state: { token: "abc" } });
  expect(localStorage.getItem(SAVED_KEY)).not.toContain(USER.email);
});

test("로그아웃하면 토큰과 사람을 지운다", () => {
  useAuthStore.getState().signIn("abc", USER);

  useAuthStore.getState().signOut();

  expect(useAuthStore.getState()).toMatchObject({ token: undefined, user: undefined });
  expect(localStorage.getItem(SAVED_KEY)).not.toContain("abc");
});

test("새로 열면 localStorage에 남은 토큰을 되살린다", async () => {
  localStorage.setItem(SAVED_KEY, JSON.stringify({ state: { token: "saved" }, version: 0 }));

  await useAuthStore.persist.rehydrate();

  expect(useAuthStore.getState()).toMatchObject({ token: "saved", user: undefined });
});

test("localStorage의 값이 토큰 모양이 아니면 로그인하지 않은 것으로 본다", async () => {
  localStorage.setItem(SAVED_KEY, JSON.stringify({ state: { token: 1 }, version: 0 }));

  await useAuthStore.persist.rehydrate();

  expect(useAuthStore.getState().token).toBeUndefined();
});
