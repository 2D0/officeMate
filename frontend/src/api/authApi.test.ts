import { afterEach, expect, test, vi } from "vitest";

import { authApi } from "@/api/authApi";
import { MOCK_EMPLOYEE } from "@/mocks/authMock";

vi.mock("@/utils/env", () => ({ env: { apiBaseUrl: "http://localhost:8080" } }));

afterEach(() => {
  vi.unstubAllGlobals();
});

test("서버의 로그인 주소로 요청하고 답을 스키마로 검사한다", async () => {
  const session = { accessToken: "abc", email: MOCK_EMPLOYEE.email, name: MOCK_EMPLOYEE.name, roles: MOCK_EMPLOYEE.roles };
  const fetchMock = vi.fn<typeof fetch>(async () => Response.json(session));
  vi.stubGlobal("fetch", fetchMock);

  expect(await authApi.signIn({ email: MOCK_EMPLOYEE.email, password: MOCK_EMPLOYEE.password })).toEqual(session);
  expect(String(fetchMock.mock.calls[0]?.[0])).toBe("http://localhost:8080/api/auth/login");

  fetchMock.mockResolvedValueOnce(Response.json({ accessToken: "abc" }));
  await expect(authApi.signIn({ email: MOCK_EMPLOYEE.email, password: MOCK_EMPLOYEE.password })).rejects.toThrow();
});
