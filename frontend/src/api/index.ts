import { authApi } from "@/api/authApi";
import { chatApi } from "@/api/chatApi";
import { documentsApi } from "@/api/documentsApi";
import { leaveApi } from "@/api/leaveApi";
import { peopleApi } from "@/api/peopleApi";
import { roomsApi } from "@/api/roomsApi";
import { createAuthMock } from "@/mocks/authMock";
import { createChatMock } from "@/mocks/chatMock";
import { createDocumentsMock } from "@/mocks/documentsMock";
import { createLeaveMock } from "@/mocks/leaveMock";
import { createPeopleMock } from "@/mocks/peopleMock";
import { createRoomsMock } from "@/mocks/roomsMock";
import { env } from "@/utils/env";

const serverApi = { auth: authApi, leave: leaveApi, rooms: roomsApi, people: peopleApi, chat: chatApi, documents: documentsApi };

export type Api = typeof serverApi;

function createMockApi() {
  const people = createPeopleMock();
  return {
    auth: createAuthMock(),
    leave: createLeaveMock(people),
    rooms: createRoomsMock(),
    people,
    chat: createChatMock(),
    documents: createDocumentsMock(),
  } satisfies Api;
}

export const isMock = env.apiBaseUrl === undefined;

export const api = isMock ? createMockApi() : serverApi;
