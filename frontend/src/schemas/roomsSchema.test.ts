import { expect, test } from "vitest";

import { slotSchema } from "@/schemas/roomsSchema";

const SLOT = { date: "2026-12-22", startTime: "09:00", endTime: "11:00", attendees: "4" };

test("09시부터 18시 사이의 2시간까지를 받고 인원을 숫자로 읽는다", () => {
  expect(slotSchema.parse(SLOT)).toEqual({ ...SLOT, attendees: 4 });
  expect(slotSchema.safeParse({ ...SLOT, startTime: "16:00", endTime: "18:00" }).success).toBe(true);
});

test.each([
  { name: "2시간을 넘는다", change: { endTime: "11:30" } },
  { name: "09시보다 이르다", change: { startTime: "08:30", endTime: "09:30" } },
  { name: "18시를 넘긴다", change: { startTime: "17:00", endTime: "18:30" } },
  { name: "끝이 시작보다 앞선다", change: { startTime: "11:00", endTime: "10:00" } },
  { name: "인원이 0명이다", change: { attendees: "0" } },
])("$name 면 받지 않는다", ({ change }) => {
  expect(slotSchema.safeParse({ ...SLOT, ...change }).success).toBe(false);
});
