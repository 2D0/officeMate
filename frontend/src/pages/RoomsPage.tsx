import { type ActionFunctionArgs, useActionData, useLoaderData } from "react-router";
import * as z from "zod";

import { api } from "@/api";
import { Screen, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { LinkButton } from "@/components/ui/Button";
import { Confirm } from "@/components/ui/Confirm";
import { EmptyState } from "@/components/ui/EmptyState";
import { List, ListItem } from "@/components/ui/List";
import { COMMON, ROOMS, TAB } from "@/constants/messages";
import { PATHS } from "@/constants/paths";
import type { Reservation } from "@/schemas/roomsSchema";
import { isAdmin, requireUser } from "@/utils/auth";
import { fieldsOf } from "@/utils/form";
import { problemOf } from "@/utils/problem";

export async function roomsLoader() {
  const user = await requireUser();
  return { reservations: await api.rooms.mine(), canManage: isAdmin(user) };
}

const reservationIdSchema = z.object({ id: z.coerce.number() });

export async function roomsAction({ request }: Pick<ActionFunctionArgs, "request">) {
  await requireUser();
  const form = reservationIdSchema.safeParse(await fieldsOf(request));
  if (!form.success) return ROOMS.failed;
  return (await problemOf(api.rooms.cancel(form.data.id), { fallback: ROOMS.failed, byStatus: { 409: ROOMS.pastCancel } })) ?? null;
}

function noteOf(reservation: Reservation) {
  return ROOMS.reservationNote(ROOMS.when(reservation.date, reservation.startTime, reservation.endTime), reservation.attendees);
}

export function RoomsPage() {
  const { reservations, canManage } = useLoaderData<typeof roomsLoader>();
  const problem = useActionData<typeof roomsAction>();
  return (
    <Screen>
      <ScreenTitle>{TAB.rooms}</ScreenTitle>
      <LinkButton to={PATHS.roomReserve} tone="solid">
        {ROOMS.reserve}
      </LinkButton>
      {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
      {reservations.length === 0 ? (
        <EmptyState title={ROOMS.noMine} />
      ) : (
        <List>
          {reservations.map((reservation) => (
            <ListItem key={reservation.id} title={reservation.roomName} note={noteOf(reservation)}>
              <Confirm
                trigger={ROOMS.cancel}
                title={ROOMS.cancelTitle}
                note={noteOf(reservation)}
                confirm={ROOMS.cancel}
                close={COMMON.close}
                values={{ id: reservation.id }}
              />
            </ListItem>
          ))}
        </List>
      )}
      {canManage && <LinkButton to={PATHS.roomsManage}>{ROOMS.manage}</LinkButton>}
    </Screen>
  );
}
