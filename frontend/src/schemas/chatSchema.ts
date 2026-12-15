import * as z from "zod";

export const QUESTION_LONGEST = 500;

export const chatMessageSchema = z.object({ id: z.number(), role: z.enum(["user", "assistant"]), content: z.string() });

export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const questionSchema = z.object({ question: z.string().trim().min(1).max(QUESTION_LONGEST) });
