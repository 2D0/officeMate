import { type ActionFunctionArgs, type LoaderFunctionArgs, useActionData, useLoaderData } from "react-router";
import * as z from "zod";

import { api } from "@/api";
import { Screen, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Badge, type BadgeProps } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Confirm } from "@/components/ui/Confirm";
import { EmptyState } from "@/components/ui/EmptyState";
import { List, ListItem } from "@/components/ui/List";
import { Pagination } from "@/components/ui/Pagination";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/Tabs";
import { COMMON, LEAVE, TAB } from "@/constants/messages";
import { PATHS, pathOfLeavePage } from "@/constants/paths";
import { type Leave, type LeaveStatus, decisionSchema, leaveListSearchSchema } from "@/schemas/leaveSchema";
import { requireUser } from "@/utils/auth";
import { fieldsOf, searchOf } from "@/utils/form";
import { problemOf } from "@/utils/problem";

export async function leaveLoader({ request }: Pick<LoaderFunctionArgs, "request">) {
  const user = await requireUser();
  const { page } = leaveListSearchSchema.parse(searchOf(request));
  const [balance, mine, departments] = await Promise.all([api.leave.balance(), api.leave.mine(page), api.people.departments()]);
  const isHead = departments.some((department) => department.headEmail === user.email);
  return { balance, mine, pending: isHead ? await api.leave.pending() : undefined };
}

const leaveActionSchema = z.discriminatedUnion("intent", [
  z.object({ intent: z.literal("cancel"), id: z.coerce.number() }),
  z.object({ intent: z.literal("decide"), id: z.coerce.number(), decision: decisionSchema }),
]);

export async function leaveAction({ request }: Pick<ActionFunctionArgs, "request">) {
  await requireUser();
  const form = leaveActionSchema.safeParse(await fieldsOf(request));
  if (!form.success) return LEAVE.failed;
  if (form.data.intent === "cancel") {
    return (await problemOf(api.leave.cancel(form.data.id), { fallback: LEAVE.failed, byStatus: { 409: LEAVE.cannotCancel } })) ?? null;
  }
  const deciding = api.leave.decide(form.data.id, form.data.decision);
  return (await problemOf(deciding, { fallback: LEAVE.failed, byStatus: { 403: LEAVE.notAllowed } })) ?? null;
}

const STATUS_TONE = { pending: "wait", approved: "ok", rejected: "danger", canceled: "plain" } as const satisfies Record<LeaveStatus, BadgeProps["tone"]>;

function titleOf(leave: Leave) {
  return LEAVE.itemTitle(LEAVE.kind[leave.kind], leave.days);
}

function noteOf(leave: Leave) {
  const period = LEAVE.period(leave.startDate, leave.endDate);
  return leave.reason === "" ? period : `${period} · ${leave.reason}`;
}

export function LeavePage() {
  const { balance, mine, pending } = useLoaderData<typeof leaveLoader>();
  const problem = useActionData<typeof leaveAction>();
  const myLeaves = (
    <>
      {mine.items.length === 0 ? (
        <EmptyState title={LEAVE.noMine} />
      ) : (
        <List>
          {mine.items.map((leave) => (
            <ListItem key={leave.id} title={titleOf(leave)} note={noteOf(leave)}>
              <Badge tone={STATUS_TONE[leave.status]}>{LEAVE.status[leave.status]}</Badge>
              {leave.status === "pending" && (
                <Confirm
                  trigger={LEAVE.cancel}
                  title={LEAVE.cancelTitle}
                  note={noteOf(leave)}
                  confirm={LEAVE.cancel}
                  close={COMMON.close}
                  values={{ intent: "cancel", id: leave.id }}
                />
              )}
            </ListItem>
          ))}
        </List>
      )}
      <Pagination label={COMMON.pages} page={mine.page} pageCount={mine.pageCount} pathOfPage={pathOfLeavePage} previous={COMMON.previous} next={COMMON.next} />
    </>
  );
  return (
    <Screen>
      <ScreenTitle>{TAB.leave}</ScreenTitle>
      <Alert>
        <p>{LEAVE.balance(balance.remaining, balance.total)}</p>
        <LinkButton to={PATHS.leaveRequest} tone="solid">
          {LEAVE.request}
        </LinkButton>
      </Alert>
      {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
      {pending === undefined ? (
        myLeaves
      ) : (
        <Tabs defaultValue="mine">
          <TabsList>
            <TabsTab value="mine">{LEAVE.mineTab}</TabsTab>
            <TabsTab value="pending">{LEAVE.pendingTab(pending.length)}</TabsTab>
          </TabsList>
          <TabsPanel value="mine">{myLeaves}</TabsPanel>
          <TabsPanel value="pending">
            {pending.length === 0 ? (
              <EmptyState title={LEAVE.noPending} />
            ) : (
              <List>
                {pending.map((leave) => (
                  <ListItem key={leave.id} title={LEAVE.requestedBy(leave.requesterName, titleOf(leave))} note={noteOf(leave)}>
                    <Confirm
                      tone="tinted"
                      trigger={LEAVE.approve}
                      title={LEAVE.approveTitle(leave.requesterName)}
                      note={noteOf(leave)}
                      confirm={LEAVE.approve}
                      close={COMMON.close}
                      values={{ intent: "decide", id: leave.id, decision: "approve" }}
                    />
                    <Confirm
                      trigger={LEAVE.reject}
                      title={LEAVE.rejectTitle(leave.requesterName)}
                      note={noteOf(leave)}
                      confirm={LEAVE.reject}
                      close={COMMON.close}
                      values={{ intent: "decide", id: leave.id, decision: "reject" }}
                    />
                  </ListItem>
                ))}
              </List>
            )}
          </TabsPanel>
        </Tabs>
      )}
    </Screen>
  );
}
