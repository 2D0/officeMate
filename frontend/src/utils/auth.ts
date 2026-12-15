import { redirect } from "react-router";

import { api } from "@/api";
import { HttpError } from "@/api/http";
import { PATHS } from "@/constants/paths";
import { FIRST_TAB, pathOfTab } from "@/constants/tabs";
import type { User } from "@/schemas/authSchema";
import { useAuthStore } from "@/store/authStore";

export async function currentUser() {
  const { token, user, setUser, signOut } = useAuthStore.getState();
  if (token === undefined) return undefined;
  if (user !== undefined) return user;
  try {
    const me = await api.auth.me();
    setUser(me);
    return me;
  } catch (error) {
    if (!(error instanceof HttpError) || error.status !== 401) throw error;
    signOut();
    return undefined;
  }
}

export async function requireUser() {
  const user = await currentUser();
  if (user === undefined) throw redirect(PATHS.login);
  return user;
}

export function isAdmin(user: User) {
  return user.roles.includes("ROLE_ADMIN");
}

export async function requireAdmin() {
  const user = await requireUser();
  if (!isAdmin(user)) throw redirect(pathOfTab(FIRST_TAB.id));
  return user;
}
