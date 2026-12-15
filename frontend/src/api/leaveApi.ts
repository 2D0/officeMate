import * as z from "zod";

import { requestJson, requestNothing } from "@/api/http";
import { type Decision, type NewLeave, balanceSchema, leaveSchema, pagedLeavesSchema } from "@/schemas/leaveSchema";

export const leaveApi = {
  balance: () => requestJson("/api/leaves/balance", balanceSchema),
  mine: (page: number) => requestJson("/api/leaves/me", pagedLeavesSchema, { query: { page } }),
  request: (leave: NewLeave) => requestNothing("/api/leaves", { method: "POST", body: leave }),
  cancel: (id: number) => requestNothing(`/api/leaves/${id}`, { method: "DELETE" }),
  pending: () => requestJson("/api/leaves/pending", z.array(leaveSchema)),
  decide: (id: number, decision: Decision) => requestNothing(`/api/leaves/${id}/${decision}`, { method: "POST" }),
};

export type LeaveApi = typeof leaveApi;
