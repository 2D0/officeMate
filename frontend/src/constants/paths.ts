import * as z from "zod";

export const PATHS = {
  login: "/login",
  signup: "/signup",
  leave: "/leave",
  leaveRequest: "/leave/new",
  rooms: "/rooms",
  roomReserve: "/rooms/new",
  roomsManage: "/rooms/manage",
  roomEdit: "/rooms/manage/:id",
  people: "/people",
  departments: "/people/departments",
  departmentEdit: "/people/departments/:id",
  chat: "/chat",
  more: "/more",
  profile: "/more/profile",
  documents: "/more/documents",
} as const;

export function pathOfLeavePage(page: number) {
  return `${PATHS.leave}?page=${page}`;
}

export function pathOfRoom(id: number) {
  return PATHS.roomEdit.replace(":id", String(id));
}

export function pathOfDepartment(id: number) {
  return PATHS.departmentEdit.replace(":id", String(id));
}

const JOINED_PARAM = "joined";

export const JOINED_PATH = `${PATHS.login}?${JOINED_PARAM}=1`;

export const loginSearchSchema = z.object({ [JOINED_PARAM]: z.string().optional() }).transform((search) => ({ hasJoined: search[JOINED_PARAM] !== undefined }));
