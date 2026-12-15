import * as z from "zod";

export const LEAVE_KINDS = ["annual", "half"] as const;

export const leaveKindSchema = z.enum(LEAVE_KINDS);

export const leaveStatusSchema = z.enum(["pending", "approved", "rejected", "canceled"]);

export type LeaveStatus = z.infer<typeof leaveStatusSchema>;

export const leaveSchema = z.object({
  id: z.number(),
  kind: leaveKindSchema,
  startDate: z.iso.date(),
  endDate: z.iso.date(),
  days: z.number(),
  reason: z.string(),
  status: leaveStatusSchema,
  requesterName: z.string(),
});

export type Leave = z.infer<typeof leaveSchema>;

export const pagedLeavesSchema = z.object({ items: z.array(leaveSchema), page: z.number(), pageCount: z.number() });

export type PagedLeaves = z.infer<typeof pagedLeavesSchema>;

export const balanceSchema = z.object({ total: z.number(), used: z.number(), remaining: z.number() });

export type Balance = z.infer<typeof balanceSchema>;

export const REASON_LONGEST = 200;

export const newLeaveSchema = z
  .object({
    kind: leaveKindSchema,
    startDate: z.iso.date(),
    endDate: z.union([z.iso.date(), z.literal("")]).default(""),
    reason: z.string().trim().max(REASON_LONGEST).default(""),
  })
  .transform((leave) => ({ ...leave, endDate: leave.kind === "half" || leave.endDate === "" ? leave.startDate : leave.endDate }))
  .refine((leave) => leave.startDate <= leave.endDate);

export type NewLeave = z.infer<typeof newLeaveSchema>;

export const decisionSchema = z.enum(["approve", "reject"]);

export type Decision = z.infer<typeof decisionSchema>;

export const leaveListSearchSchema = z.object({ page: z.coerce.number().int().min(1).catch(1) });
