import { afterEach, expect, test } from "vitest";

import { HttpError } from "@/api/http";
import { MOCK_ADMIN, MOCK_EMPLOYEE, MOCK_LEAD, mockSignIn } from "@/mocks/authMock";
import { MOCK_ANNUAL_DAYS, MOCK_PAGE_SIZE, createLeaveMock } from "@/mocks/leaveMock";
import { createPeopleMock } from "@/mocks/peopleMock";
import { newLeaveSchema } from "@/schemas/leaveSchema";
import { useAuthStore } from "@/store/authStore";

const SEEDED_APPROVED_DAYS = 3;

function signedInAs(account: { email: string }) {
  mockSignIn(account.email);
  return createLeaveMock(createPeopleMock());
}

function leaveOf(fields: Record<string, string>) {
  return newLeaveSchema.parse(fields);
}

afterEach(() => {
  useAuthStore.getState().signOut();
});

test("남은 연차는 연차에서 승인된 일수를 뺀 값이고 반차는 0.5일이다", async () => {
  expect(await signedInAs(MOCK_EMPLOYEE).balance()).toEqual({
    total: MOCK_ANNUAL_DAYS,
    used: SEEDED_APPROVED_DAYS,
    remaining: MOCK_ANNUAL_DAYS - SEEDED_APPROVED_DAYS,
  });
});

test("내 신청은 최근 날짜부터 한 쪽에 정해진 수만큼 준다", async () => {
  const leave = signedInAs(MOCK_EMPLOYEE);

  const first = await leave.mine(1);

  expect(first.items).toHaveLength(MOCK_PAGE_SIZE);
  expect(first.pageCount).toBe(2);
  expect(first.items[0]?.startDate).toBe("2026-12-24");
  expect((await leave.mine(2)).items).toHaveLength(1);
});

test("이미 신청한 기간과 겹치면 받지 않는다", async () => {
  const leave = signedInAs(MOCK_EMPLOYEE);

  await expect(leave.request(leaveOf({ kind: "annual", startDate: "2026-12-23", endDate: "2026-12-24" }))).rejects.toEqual(new HttpError(409));
});

test("남은 연차보다 긴 신청은 받지 않는다", async () => {
  const leave = signedInAs(MOCK_EMPLOYEE);

  await expect(leave.request(leaveOf({ kind: "annual", startDate: "2027-01-04", endDate: "2027-01-16" }))).rejects.toEqual(new HttpError(422));
  await leave.request(leaveOf({ kind: "annual", startDate: "2027-01-04", endDate: "2027-01-15" }));

  expect((await leave.mine(1)).items[0]).toMatchObject({ days: 12, status: "pending", requesterName: MOCK_EMPLOYEE.name });
});

test("대기 중인 신청만 취소한다", async () => {
  const leave = signedInAs(MOCK_EMPLOYEE);
  const [waiting, approved] = (await leave.mine(1)).items;

  await expect(leave.cancel(approved?.id ?? 0)).rejects.toEqual(new HttpError(409));
  await leave.cancel(waiting?.id ?? 0);

  expect((await leave.mine(1)).items[0]?.status).toBe("canceled");
});

test("같은 부서의 부서장만 대기 목록을 보고 승인한다", async () => {
  await expect(signedInAs(MOCK_EMPLOYEE).pending()).rejects.toEqual(new HttpError(403));
  expect(await signedInAs(MOCK_ADMIN).pending()).toEqual([]);

  const leave = signedInAs(MOCK_LEAD);
  const [waiting] = await leave.pending();
  await leave.decide(waiting?.id ?? 0, "approve");

  expect(await leave.pending()).toEqual([]);
  mockSignIn(MOCK_EMPLOYEE.email);
  expect((await leave.balance()).used).toBe(SEEDED_APPROVED_DAYS + 1);
});

test("다른 부서의 신청은 부서장이어도 처리하지 못한다", async () => {
  const leave = signedInAs(MOCK_ADMIN);

  await expect(leave.decide(1, "approve")).rejects.toEqual(new HttpError(403));
});
