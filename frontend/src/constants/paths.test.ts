import { expect, test } from "vitest";

import { JOINED_PATH, PATHS, loginSearchSchema } from "@/constants/paths";

test("로그인 주소에 joined가 없으면 가입했다는 안내를 보이지 않는다", () => {
  expect(loginSearchSchema.parse({})).toEqual({ hasJoined: false });
  expect(loginSearchSchema.parse({ other: "1" })).toEqual({ hasJoined: false });
});

test("로그인 주소에 joined가 있으면 안내를 보인다", () => {
  expect(loginSearchSchema.parse({ joined: "1" })).toEqual({ hasJoined: true });
});

test("글자가 아닌 joined 값은 스키마가 거른다", () => {
  expect(loginSearchSchema.safeParse({ joined: 1 }).success).toBe(false);
});

test("가입한 사람이 가는 주소는 로그인 주소에 joined를 붙인 것이고, 스키마가 그 주소를 가입함으로 읽는다", () => {
  const joinedUrl = new URL(JOINED_PATH, "https://officemate.example");
  expect(joinedUrl.pathname).toBe(PATHS.login);
  expect(loginSearchSchema.parse(Object.fromEntries(joinedUrl.searchParams))).toEqual({ hasJoined: true });
});
