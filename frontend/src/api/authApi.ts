import { requestJson, requestNothing } from "@/api/http";
import { type Credentials, type NewAccount, type Profile, sessionSchema, userSchema } from "@/schemas/authSchema";

export const authApi = {
  signIn: (credentials: Credentials) => requestJson("/api/auth/login", sessionSchema, { method: "POST", body: credentials }),
  signUp: (account: NewAccount) => requestNothing("/api/auth/signup", { method: "POST", body: account }),
  me: () => requestJson("/api/auth/me", userSchema),
  updateMe: (profile: Profile) => requestJson("/api/auth/me", userSchema, { method: "PUT", body: profile }),
};

export type AuthApi = typeof authApi;
