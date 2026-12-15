import { type ActionFunctionArgs, type LoaderFunctionArgs, data, redirect, useActionData, useLoaderData } from "react-router";
import * as z from "zod";

import { api } from "@/api";
import { Screen, ScreenForm, ScreenTitle } from "@/components/layout/Screen";
import { Alert } from "@/components/ui/Alert";
import { Button, LinkButton } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { COMMON, ROOMS } from "@/constants/messages";
import { PATHS } from "@/constants/paths";
import { roomChangeSchema } from "@/schemas/roomsSchema";
import { requireAdmin } from "@/utils/auth";
import { fieldsOf } from "@/utils/form";
import { problemOf } from "@/utils/problem";

const roomParamsSchema = z.object({ id: z.coerce.number() });

export async function roomEditLoader({ params }: Pick<LoaderFunctionArgs, "params">) {
  await requireAdmin();
  const id = roomParamsSchema.safeParse(params).data?.id;
  const room = (await api.rooms.rooms()).find((one) => one.id === id);
  if (room === undefined) throw data(null, { status: 404 });
  return { room };
}

export async function roomEditAction({ request, params }: Pick<ActionFunctionArgs, "request" | "params">) {
  await requireAdmin();
  const { id } = roomParamsSchema.parse(params);
  const room = roomChangeSchema.safeParse(await fieldsOf(request));
  if (!room.success) return ROOMS.checkRoom;
  const problem = await problemOf(api.rooms.changeRoom(id, room.data), { fallback: ROOMS.failed, byStatus: { 409: ROOMS.nameTaken } });
  return problem ?? redirect(PATHS.roomsManage);
}

export function RoomEditPage() {
  const { room } = useLoaderData<typeof roomEditLoader>();
  const problem = useActionData<typeof roomEditAction>();
  return (
    <Screen>
      <ScreenTitle>{room.name}</ScreenTitle>
      <ScreenForm>
        {typeof problem === "string" && <Alert tone="danger">{problem}</Alert>}
        <TextField label={ROOMS.roomName} name="name" defaultValue={room.name} required />
        <TextField label={ROOMS.roomCapacity} name="capacity" type="number" min={1} defaultValue={room.capacity} required />
        <Button type="submit" tone="solid">
          {COMMON.save}
        </Button>
        <LinkButton to={PATHS.roomsManage}>{COMMON.back}</LinkButton>
      </ScreenForm>
    </Screen>
  );
}
