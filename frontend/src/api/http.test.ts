import { afterEach, expect, test, vi } from "vitest";
import * as z from "zod";

import { HttpError, requestJson, requestNothing } from "@/api/http";
import { useAuthStore } from "@/store/authStore";

vi.mock("@/utils/env", () => ({ env: { apiBaseUrl: "http://localhost:8080" } }));

const thingSchema = z.object({ id: z.number() });

function stubFetch(response: Response) {
  const fetchMock = vi.fn<typeof fetch>(async () => response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  useAuthStore.getState().signOut();
});

test("서버 주소 뒤에 경로와 검색 값을 붙여 요청한다", async () => {
  const fetchMock = stubFetch(Response.json({ id: 1 }));

  await requestJson("/api/things", thingSchema, { query: { page: 2, name: undefined } });

  expect(String(fetchMock.mock.calls[0]?.[0])).toBe("http://localhost:8080/api/things?page=2");
});

test("토큰이 있으면 Authorization 헤더에 붙이고 본문을 JSON으로 보낸다", async () => {
  const fetchMock = stubFetch(Response.json({ id: 1 }));
  useAuthStore.setState({ token: "abc" });

  expect(await requestJson("/api/things", thingSchema, { method: "POST", body: { name: "연차" } })).toEqual({ id: 1 });

  const init = fetchMock.mock.calls[0]?.[1];
  expect(init?.method).toBe("POST");
  expect(init?.body).toBe('{"name":"연차"}');
  const headers = new Headers(init?.headers);
  expect(headers.get("Authorization")).toBe("Bearer abc");
  expect(headers.get("Content-Type")).toBe("application/json");
});

test("토큰이 없으면 Authorization 헤더를 붙이지 않는다", async () => {
  const fetchMock = stubFetch(Response.json({ id: 1 }));

  await requestJson("/api/things", thingSchema);

  expect(new Headers(fetchMock.mock.calls[0]?.[1]?.headers).has("Authorization")).toBe(false);
});

test("파일을 보낼 때는 본문을 그대로 보내고 Content-Type을 붙이지 않는다", async () => {
  const fetchMock = stubFetch(new Response(null, { status: 201 }));
  const body = new FormData();

  await requestNothing("/api/things", { method: "POST", body });

  const init = fetchMock.mock.calls[0]?.[1];
  expect(init?.body).toBe(body);
  expect(new Headers(init?.headers).has("Content-Type")).toBe(false);
});

test("서버가 실패를 답하면 상태 코드를 담은 HttpError를 던진다", async () => {
  stubFetch(new Response(null, { status: 401 }));

  const error = await requestJson("/api/things", thingSchema).catch((caught: unknown) => caught);

  expect(error).toBeInstanceOf(HttpError);
  expect(error).toMatchObject({ status: 401 });
});

test("서버가 스키마와 다른 모양을 답하면 받지 않는다", async () => {
  stubFetch(Response.json({ id: "하나" }));

  await expect(requestJson("/api/things", thingSchema)).rejects.toThrow();
});

test("본문이 없는 답은 읽지 않고 끝낸다", async () => {
  stubFetch(new Response(null, { status: 201 }));

  await expect(requestNothing("/api/things", { method: "POST", body: {} })).resolves.toBeUndefined();
});
