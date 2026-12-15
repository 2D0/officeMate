import * as z from "zod";

import { requestJson, requestNothing } from "@/api/http";
import { chatMessageSchema } from "@/schemas/chatSchema";

export const chatApi = {
  history: () => requestJson("/api/chat/messages", z.array(chatMessageSchema)),
  ask: (question: string) => requestNothing("/api/chat", { method: "POST", body: { question } }),
};

export type ChatApi = typeof chatApi;
