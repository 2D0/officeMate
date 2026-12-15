import { HttpError } from "@/api/http";

export interface ProblemMessages {
  fallback: string;
  byStatus?: Partial<Record<number, string>>;
}

export async function problemOf(work: Promise<unknown>, messages: ProblemMessages) {
  try {
    await work;
    return undefined;
  } catch (error) {
    if (error instanceof HttpError) return messages.byStatus?.[error.status] ?? messages.fallback;
    return messages.fallback;
  }
}
