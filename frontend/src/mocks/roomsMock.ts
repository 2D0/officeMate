import { HttpError } from "@/api/http";
import type { RoomsApi } from "@/api/roomsApi";
import { MOCK_EMPLOYEE, MOCK_LEAD, mockEmailOfToken } from "@/mocks/authMock";
import type { NewReservation, Room, Slot } from "@/schemas/roomsSchema";

interface MockReservation extends NewReservation {
  id: number;
  requesterEmail: string;
}

export const MOCK_SMALL_ROOM = { id: 1, name: "소회의실 A", capacity: 4 };

export const MOCK_MIDDLE_ROOM = { id: 2, name: "중회의실 B", capacity: 8 };

export const MOCK_LARGE_ROOM = { id: 3, name: "대회의실", capacity: 20 };

export const MOCK_BUSY_SLOT = { date: "2026-12-22", startTime: "10:00", endTime: "11:00" };

const DATE_LENGTH = 10;

function today() {
  return new Date().toISOString().slice(0, DATE_LENGTH);
}

function nextIdOf(items: readonly { id: number }[]) {
  return Math.max(0, ...items.map((item) => item.id)) + 1;
}

export function createRoomsMock() {
  const rooms = new Array<Room>({ ...MOCK_SMALL_ROOM }, { ...MOCK_MIDDLE_ROOM }, { ...MOCK_LARGE_ROOM });
  const reservations = new Array<MockReservation>(
    { ...MOCK_BUSY_SLOT, id: 1, roomId: MOCK_SMALL_ROOM.id, attendees: 3, requesterEmail: MOCK_LEAD.email },
    { ...MOCK_BUSY_SLOT, id: 2, roomId: MOCK_MIDDLE_ROOM.id, attendees: 6, requesterEmail: MOCK_EMPLOYEE.email },
  );
  const roomOf = (id: number) => {
    const room = rooms.find((one) => one.id === id);
    if (room === undefined) throw new HttpError(404);
    return room;
  };
  const isBusy = (roomId: number, slot: Pick<Slot, "date" | "startTime" | "endTime">) =>
    reservations.some((one) => one.roomId === roomId && one.date === slot.date && one.startTime < slot.endTime && slot.startTime < one.endTime);
  const hasNameOf = (name: string, exceptId?: number) => rooms.some((room) => room.name === name && room.id !== exceptId);
  return {
    async rooms() {
      return rooms.map((room) => ({ ...room }));
    },
    async addRoom(room) {
      if (hasNameOf(room.name)) throw new HttpError(409);
      rooms.push({ ...room, id: nextIdOf(rooms) });
    },
    async changeRoom(id, { name, capacity }) {
      const room = roomOf(id);
      if (hasNameOf(name, id)) throw new HttpError(409);
      room.name = name;
      room.capacity = capacity;
    },
    async removeRoom(id) {
      rooms.splice(rooms.indexOf(roomOf(id)), 1);
    },
    async freeRooms(slot) {
      return rooms.filter((room) => room.capacity >= slot.attendees && !isBusy(room.id, slot)).map((room) => ({ ...room }));
    },
    async reserve(reservation) {
      const room = roomOf(reservation.roomId);
      if (reservation.attendees > room.capacity) throw new HttpError(422);
      if (isBusy(room.id, reservation)) throw new HttpError(409);
      reservations.push({ ...reservation, id: nextIdOf(reservations), requesterEmail: mockEmailOfToken() });
    },
    async mine() {
      const email = mockEmailOfToken();
      return reservations
        .filter((one) => one.requesterEmail === email)
        .toSorted((one, other) => `${one.date}${one.startTime}`.localeCompare(`${other.date}${other.startTime}`))
        .map((one) => ({
          id: one.id,
          roomName: rooms.find((room) => room.id === one.roomId)?.name ?? "",
          date: one.date,
          startTime: one.startTime,
          endTime: one.endTime,
          attendees: one.attendees,
        }));
    },
    async cancel(id) {
      const email = mockEmailOfToken();
      const reservation = reservations.find((one) => one.id === id && one.requesterEmail === email);
      if (reservation === undefined) throw new HttpError(404);
      if (reservation.date < today()) throw new HttpError(409);
      reservations.splice(reservations.indexOf(reservation), 1);
    },
  } satisfies RoomsApi;
}
