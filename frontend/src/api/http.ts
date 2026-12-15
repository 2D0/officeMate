import * as z from "zod";

import { useAuthStore } from "@/store/authStore";
import { env } from "@/utils/env";

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Record<string, string | number | undefined>;
  body?: unknown;
}

function urlOf(path: string, query: RequestOptions["query"] = {}) {
  if (env.apiBaseUrl === undefined) throw new Error("VITE_API_BASE_URL이 없어 서버에 요청할 수 없다");
  const url = new URL(path, env.apiBaseUrl);
  for (const [name, value] of Object.entries(query)) if (value !== undefined) url.searchParams.set(name, String(value));
  return url;
}

function bodyToSend(body: unknown) {
  if (body === undefined) return undefined;
  if (body instanceof FormData) return body;
  return JSON.stringify(body);
}

async function send(path: string, { method = "GET", query, body }: RequestOptions) {
  const headers = new Headers();
  const { token } = useAuthStore.getState();
  if (token !== undefined) headers.set("Authorization", `Bearer ${token}`);
  if (body !== undefined && !(body instanceof FormData)) headers.set("Content-Type", "application/json");
  const response = await fetch(urlOf(path, query), { method, headers, body: bodyToSend(body) });
  if (!response.ok) throw new HttpError(response.status);
  return response;
}

export async function requestJson<Schema extends z.ZodType>(path: string, schema: Schema, options: RequestOptions = {}) {
  const response = await send(path, options);
  return schema.parse(await response.json());
}

export async function requestNothing(path: string, options: RequestOptions = {}) {
  await send(path, options);
}
