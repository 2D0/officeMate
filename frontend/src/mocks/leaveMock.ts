import { HttpError } from "@/api/http";
import type { LeaveApi } from "@/api/leaveApi";
import type { PeopleApi } from "@/api/peopleApi";
import { MOCK_EMPLOYEE, mockEmailOfToken } from "@/mocks/authMock";
import type { Leave, NewLeave } from "@/schemas/leaveSchema";

interface MockLeave extends Leave {
  requesterEmail: string;
}

export const MOCK_ANNUAL_DAYS = 15;

export const MOCK_PAGE_SIZE = 5;

const DAY_IN_MS = 86_400_000;

const HALF_DAY = 0.5;

const SEEDS = [
  { kind: "annual", startDate: "2026-12-24", endDate: "2026-12-24", days: 1, reason: "개인 일정", status: "pending" },
  { kind: "annual", startDate: "2026-12-01", endDate: "2026-12-02", days: 2, reason: "가족 여행", status: "approved" },
  { kind: "half", startDate: "2026-11-20", endDate: "2026-11-20", days: HALF_DAY, reason: "병원", status: "approved" },
  { kind: "annual", startDate: "2026-11-05", endDate: "2026-11-06", days: 2, reason: "", status: "rejected" },
  { kind: "annual", startDate: "2026-10-12", endDate: "2026-10-12", days: 1, reason: "이사", status: "canceled" },
  { kind: "half", startDate: "2026-09-18", endDate: "2026-09-18", days: HALF_DAY, reason: "", status: "approved" },
] as const;

function daysOf({ kind, startDate, endDate }: NewLeave) {
  if (kind === "half") return HALF_DAY;
  return (Date.parse(endDate) - Date.parse(startDate)) / DAY_IN_MS + 1;
}

function shown(leave: MockLeave) {
  return {
    id: leave.id,
    kind: leave.kind,
    startDate: leave.startDate,
    endDate: leave.endDate,
    days: leave.days,
    reason: leave.reason,
    status: leave.status,
    requesterName: leave.requesterName,
  };
}

export function createLeaveMock(people: PeopleApi) {
  const leaves = new Array<MockLeave>();
  SEEDS.forEach((seed, index) => leaves.push({ ...seed, id: index + 1, requesterEmail: MOCK_EMPLOYEE.email, requesterName: MOCK_EMPLOYEE.name }));
  const everyone = () => people.employees({ departmentId: undefined, name: "" });
  const mineOf = (email: string) => leaves.filter((leave) => leave.requesterEmail === email);
  const usedOf = (email: string) =>
    mineOf(email)
      .filter((leave) => leave.status === "approved")
      .reduce((sum, leave) => sum + leave.days, 0);
  const waitingFor = async (headEmail: string) => {
    const department = (await people.departments()).find((one) => one.headEmail === headEmail);
    if (department === undefined) throw new HttpError(403);
    const memberEmails = (await people.employees({ departmentId: department.id, name: "" })).map((member) => member.email);
    return leaves.filter((leave) => leave.status === "pending" && leave.requesterEmail !== headEmail && memberEmails.includes(leave.requesterEmail));
  };
  return {
    async balance() {
      const used = usedOf(mockEmailOfToken());
      return { total: MOCK_ANNUAL_DAYS, used, remaining: MOCK_ANNUAL_DAYS - used };
    },
    async mine(page) {
      const mine = mineOf(mockEmailOfToken()).toSorted((one, other) => other.startDate.localeCompare(one.startDate));
      const start = (page - 1) * MOCK_PAGE_SIZE;
      return { items: mine.slice(start, start + MOCK_PAGE_SIZE).map(shown), page, pageCount: Math.max(1, Math.ceil(mine.length / MOCK_PAGE_SIZE)) };
    },
    async request(leave) {
      const email = mockEmailOfToken();
      const days = daysOf(leave);
      const isTaken = mineOf(email).some(
        (one) => (one.status === "pending" || one.status === "approved") && one.startDate <= leave.endDate && leave.startDate <= one.endDate,
      );
      if (isTaken) throw new HttpError(409);
      if (usedOf(email) + days > MOCK_ANNUAL_DAYS) throw new HttpError(422);
      const requesterName = (await everyone()).find((one) => one.email === email)?.name ?? email;
      leaves.push({ ...leave, id: leaves.length + 1, days, status: "pending", requesterEmail: email, requesterName });
    },
    async cancel(id) {
      const leave = mineOf(mockEmailOfToken()).find((one) => one.id === id);
      if (leave === undefined) throw new HttpError(404);
      if (leave.status !== "pending") throw new HttpError(409);
      leave.status = "canceled";
    },
    async pending() {
      return (await waitingFor(mockEmailOfToken())).map(shown);
    },
    async decide(id, decision) {
      const leave = (await waitingFor(mockEmailOfToken())).find((one) => one.id === id);
      if (leave === undefined) throw new HttpError(403);
      leave.status = decision === "approve" ? "approved" : "rejected";
    },
  } satisfies LeaveApi;
}
