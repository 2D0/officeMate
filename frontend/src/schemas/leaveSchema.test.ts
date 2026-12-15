import { expect, test } from "vitest";

import { newLeaveSchema } from "@/schemas/leaveSchema";

test("반차와 끝 날짜를 비운 신청은 시작 날짜 하루로 읽는다", () => {
  expect(newLeaveSchema.parse({ kind: "half", startDate: "2026-12-30", endDate: "2026-12-31" }).endDate).toBe("2026-12-30");
  expect(newLeaveSchema.parse({ kind: "annual", startDate: "2026-12-30", endDate: "" })).toMatchObject({ endDate: "2026-12-30", reason: "" });
});

test("끝 날짜가 시작 날짜보다 앞서거나 날짜 모양이 아니면 받지 않는다", () => {
  expect(newLeaveSchema.safeParse({ kind: "annual", startDate: "2026-12-30", endDate: "2026-12-29" }).success).toBe(false);
  expect(newLeaveSchema.safeParse({ kind: "annual", startDate: "내일" }).success).toBe(false);
  expect(newLeaveSchema.safeParse({ kind: "sick", startDate: "2026-12-30" }).success).toBe(false);
});
