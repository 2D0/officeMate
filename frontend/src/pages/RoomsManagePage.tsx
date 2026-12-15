import { type ActionFunctionArgs, useActionData, useLoaderData } from "react-router";
import * as z from "zod";

import { api } from "@/api";
import { Screen, ScreenForm, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Button, LinkButton } from "@/components/ui/Button";
import { Confirm } from "@/components/ui/Confirm";
import { EmptyState } from "@/components/ui/EmptyState";
import { HiddenFields } from "@/components/ui/HiddenFields";
import { List, ListItem } from "@/components/ui/List";
import { TextField } from "@/components/ui/TextField";
import { COMMON, ROOMS } from "@/constants/messages";
import { PATHS, pathOfRoom } from "@/constants/paths";
import { roomChangeSchema } from "@/schemas/roomsSchema";
import { requireAdmin } from "@/utils/auth";
import { fieldsOf } from "@/utils/form";
import { problemOf } from "@/utils/problem";

export async function roomsManageLoader() {
  await requireAdmin();
  return { rooms: await api.rooms.rooms() };
}

const roomsActionSchema = z.discriminatedUnion("intent", [
  roomChangeSchema.extend({ intent: z.literal("add") }),
  z.object({ intent: z.literal("remove"), id: z.coerce.number() }),
]);

export async function roomsManageAction({ request }: Pick<ActionFunctionArgs, "request">) {
  await requireAdmin();
  const form = roomsActionSchema.safeParse(await fieldsOf(request));
  if (!form.success) return ROOMS.checkRoom;
  if (form.data.intent === "remove") return (await problemOf(api.rooms.removeRoom(form.data.id), { fallback: ROOMS.failed })) ?? null;
  const adding = api.rooms.addRoom({ name: form.data.name, capacity: form.data.capacity });
  return (await problemOf(adding, { fallback: ROOMS.failed, byStatus: { 409: ROOMS.nameTaken } })) ?? null;
}

export function RoomsManagePage() {
  const { rooms } = useLoaderData<typeof roomsManageLoader>();
  const problem = useActionData<typeof roomsManageAction>();
  return (
    <Screen>
      <ScreenTitle>{ROOMS.manage}</ScreenTitle>
      {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
      <ScreenForm key={rooms.length}>
        <HiddenFields values={{ intent: "add" }} />
        <TextField label={ROOMS.roomName} name="name" required />
        <TextField label={ROOMS.roomCapacity} name="capacity" type="number" min={1} required />
        <Button type="submit" tone="tinted">
          {COMMON.add}
        </Button>
      </ScreenForm>
      {rooms.length === 0 ? (
        <EmptyState title={ROOMS.noRooms} />
      ) : (
        <List>
          {rooms.map((room) => (
            <ListItem key={room.id} title={room.name} note={ROOMS.capacity(room.capacity)}>
              <LinkButton to={pathOfRoom(room.id)}>{COMMON.edit}</LinkButton>
              <Confirm
                trigger={COMMON.remove}
                title={ROOMS.removeTitle(room.name)}
                confirm={COMMON.remove}
                close={COMMON.close}
                values={{ intent: "remove", id: room.id }}
              />
            </ListItem>
          ))}
        </List>
      )}
      <LinkButton to={PATHS.rooms}>{COMMON.back}</LinkButton>
    </Screen>
  );
}
