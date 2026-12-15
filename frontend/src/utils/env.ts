import * as z from "zod";

const envSchema = z
  .object({ VITE_API_BASE_URL: z.union([z.literal(""), z.url()]).optional() })
  .transform((raw) => ({ apiBaseUrl: raw.VITE_API_BASE_URL === "" ? undefined : raw.VITE_API_BASE_URL }));

export function readEnv(source: unknown) {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;
  const names = [...new Set(result.error.issues.map((issue) => String(issue.path[0])))];
  throw new Error(`환경 변수가 없거나 모양이 틀리다: ${names.join(", ")}`);
}

export const env = readEnv(import.meta.env);
