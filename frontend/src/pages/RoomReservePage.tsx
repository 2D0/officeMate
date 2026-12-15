import { type ActionFunctionArgs, type LoaderFunctionArgs, redirect, useActionData, useLoaderData } from "react-router";

import { api } from "@/api";
import { Screen, ScreenForm, ScreenNote, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Button, LinkButton } from "@/components/ui/Button";
import { Confirm } from "@/components/ui/Confirm";
import { EmptyState } from "@/components/ui/EmptyState";
import { List, ListItem } from "@/components/ui/List";
import { TextField } from "@/components/ui/TextField";
import { COMMON, ROOMS } from "@/constants/messages";
import { PATHS } from "@/constants/paths";
import { CLOSE_TIME, OPEN_TIME, newReservationSchema, slotDraftSchema, slotSchema } from "@/schemas/roomsSchema";
import { requireUser } from "@/utils/auth";
import { fieldsOf, searchOf } from "@/utils/form";
import { problemOf } from "@/utils/problem";

export async function roomReserveLoader({ request }: Pick<LoaderFunctionArgs, "request">) {
  await requireUser();
  const search = searchOf(request);
  const draft = slotDraftSchema.parse(search);
  const hasSearched = Object.keys(search).length > 0;
  const slot = slotSchema.safeParse(search);
  if (!slot.success) return { draft, isWrongSlot: hasSearched, slot: undefined, rooms: undefined };
  return { draft, isWrongSlot: false, slot: slot.data, rooms: await api.rooms.freeRooms(slot.data) };
}

export async function roomReserveAction({ request }: Pick<ActionFunctionArgs, "request">) {
  await requireUser();
  const reservation = newReservationSchema.safeParse(await fieldsOf(request));
  if (!reservation.success) return ROOMS.checkSlot;
  const problem = await problemOf(api.rooms.reserve(reservation.data), {
    fallback: ROOMS.failed,
    byStatus: { 409: ROOMS.taken, 422: ROOMS.overCapacity },
  });
  return problem ?? redirect(PATHS.rooms);
}

export function RoomReservePage() {
  const { draft, isWrongSlot, slot, rooms } = useLoaderData<typeof roomReserveLoader>();
  const problem = useActionData<typeof roomReserveAction>();
  return (
    <Screen>
      <ScreenTitle>{ROOMS.reserve}</ScreenTitle>
      <ScreenNote>{ROOMS.rule}</ScreenNote>
      <ScreenForm method="get">
        {isWrongSlot && <Alert tone="danger">{ROOMS.checkSlot}</Alert>}
        <TextField label={ROOMS.date} name="date" type="date" defaultValue={draft.date} required />
        <TextField label={ROOMS.startTime} name="startTime" type="time" min={OPEN_TIME} max={CLOSE_TIME} defaultValue={draft.startTime} required />
        <TextField label={ROOMS.endTime} name="endTime" type="time" min={OPEN_TIME} max={CLOSE_TIME} defaultValue={draft.endTime} required />
        <TextField label={ROOMS.attendees} name="attendees" type="number" min={1} defaultValue={draft.attendees} required />
        <Button type="submit" tone="tinted">
          {ROOMS.find}
        </Button>
      </ScreenForm>
      {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
      {rooms?.length === 0 && <EmptyState title={ROOMS.noFree} />}
      {slot !== undefined && rooms !== undefined && rooms.length > 0 && (
        <List>
          {rooms.map((room) => (
            <ListItem key={room.id} title={room.name} note={ROOMS.capacity(room.capacity)}>
              <Confirm
                tone="tinted"
                trigger={ROOMS.reserveOne}
                title={ROOMS.reserveTitle(room.name)}
                note={ROOMS.reservationNote(ROOMS.when(slot.date, slot.startTime, slot.endTime), slot.attendees)}
                confirm={ROOMS.reserveOne}
                close={COMMON.close}
                values={{ ...slot, roomId: room.id }}
              />
            </ListItem>
          ))}
        </List>
      )}
      <LinkButton to={PATHS.rooms}>{COMMON.back}</LinkButton>
    </Screen>
  );
}
