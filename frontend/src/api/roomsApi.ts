import * as z from "zod";

import { requestJson, requestNothing } from "@/api/http";
import { type NewReservation, type RoomChange, type Slot, reservationSchema, roomSchema } from "@/schemas/roomsSchema";

export const roomsApi = {
  rooms: () => requestJson("/api/rooms", z.array(roomSchema)),
  addRoom: (room: RoomChange) => requestNothing("/api/rooms", { method: "POST", body: room }),
  changeRoom: (id: number, room: RoomChange) => requestNothing(`/api/rooms/${id}`, { method: "PUT", body: room }),
  removeRoom: (id: number) => requestNothing(`/api/rooms/${id}`, { method: "DELETE" }),
  freeRooms: (slot: Slot) => requestJson("/api/rooms/free", z.array(roomSchema), { query: slot }),
  reserve: (reservation: NewReservation) => requestNothing("/api/reservations", { method: "POST", body: reservation }),
  mine: () => requestJson("/api/reservations/me", z.array(reservationSchema)),
  cancel: (id: number) => requestNothing(`/api/reservations/${id}`, { method: "DELETE" }),
};

export type RoomsApi = typeof roomsApi;
