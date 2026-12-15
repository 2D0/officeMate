import { expect, test } from "vitest";

import { readEnv } from "@/utils/env";

test("서버 주소가 없거나 비어 있으면 더미로 동작한다", () => {
  expect(readEnv({}).apiBaseUrl).toBeUndefined();
  expect(readEnv({ VITE_API_BASE_URL: "" }).apiBaseUrl).toBeUndefined();
});

test("서버 주소가 있으면 그 서버에 붙는다", () => {
  expect(readEnv({ VITE_API_BASE_URL: "http://localhost:8080" }).apiBaseUrl).toBe("http://localhost:8080");
});

test("주소가 아닌 값은 이름을 알리며 실패한다", () => {
  expect(() => readEnv({ VITE_API_BASE_URL: "주소아님" })).toThrow(/VITE_API_BASE_URL/);
});

test("다른 환경 변수는 읽지 않는다", () => {
  expect(readEnv({ MODE: "development", DEV: true })).toEqual({ apiBaseUrl: undefined });
});
