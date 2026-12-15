import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { HttpError } from "@/api/http";
import { MOCK_EMPLOYEE, mockSignIn } from "@/mocks/authMock";
import { MOCK_BUSY_SLOT, MOCK_LARGE_ROOM, MOCK_MIDDLE_ROOM, MOCK_SMALL_ROOM, createRoomsMock } from "@/mocks/roomsMock";
import { useAuthStore } from "@/store/authStore";

beforeEach(() => {
  mockSignIn(MOCK_EMPLOYEE.email);
});

afterEach(() => {
  useAuthStore.getState().signOut();
  vi.useRealTimers();
});

test("빈 회의실 찾기는 예약이 겹치는 곳과 정원이 모자란 곳을 뺀다", async () => {
  const rooms = createRoomsMock();

  expect(await rooms.freeRooms({ ...MOCK_BUSY_SLOT, attendees: 2 })).toEqual([MOCK_LARGE_ROOM]);
  expect(await rooms.freeRooms({ ...MOCK_BUSY_SLOT, startTime: "11:00", endTime: "12:00", attendees: 6 })).toEqual([MOCK_MIDDLE_ROOM, MOCK_LARGE_ROOM]);
});

test("시간이 겹치는 예약과 정원을 넘는 예약은 받지 않는다", async () => {
  const rooms = createRoomsMock();

  await expect(rooms.reserve({ ...MOCK_BUSY_SLOT, startTime: "10:30", endTime: "11:30", attendees: 2, roomId: MOCK_SMALL_ROOM.id })).rejects.toEqual(
    new HttpError(409),
  );
  await expect(rooms.reserve({ ...MOCK_BUSY_SLOT, startTime: "13:00", endTime: "14:00", attendees: 5, roomId: MOCK_SMALL_ROOM.id })).rejects.toEqual(
    new HttpError(422),
  );
});

test("예약하면 내 예약에 날짜와 시간 순서로 보인다", async () => {
  const rooms = createRoomsMock();

  await rooms.reserve({ ...MOCK_BUSY_SLOT, startTime: "09:00", endTime: "10:00", attendees: 2, roomId: MOCK_SMALL_ROOM.id });

  expect((await rooms.mine()).map((one) => `${one.roomName} ${one.startTime}`)).toEqual([`${MOCK_SMALL_ROOM.name} 09:00`, `${MOCK_MIDDLE_ROOM.name} 10:00`]);
});

test("지난 예약은 취소하지 못하고 앞으로의 예약은 취소한다", async () => {
  const rooms = createRoomsMock();
  const [mine] = await rooms.mine();
  vi.useFakeTimers({ now: new Date("2026-12-23T00:00:00Z") });

  await expect(rooms.cancel(mine?.id ?? 0)).rejects.toEqual(new HttpError(409));

  vi.setSystemTime(new Date("2026-12-21T00:00:00Z"));
  await rooms.cancel(mine?.id ?? 0);

  expect(await rooms.mine()).toEqual([]);
});

test("같은 이름의 회의실은 더하지 못하고, 고치고 지운다", async () => {
  const rooms = createRoomsMock();

  await expect(rooms.addRoom({ name: MOCK_SMALL_ROOM.name, capacity: 2 })).rejects.toEqual(new HttpError(409));
  await rooms.changeRoom(MOCK_SMALL_ROOM.id, { name: "소회의실 C", capacity: 6 });
  await rooms.removeRoom(MOCK_LARGE_ROOM.id);

  expect(await rooms.rooms()).toEqual([{ id: MOCK_SMALL_ROOM.id, name: "소회의실 C", capacity: 6 }, MOCK_MIDDLE_ROOM]);
});
