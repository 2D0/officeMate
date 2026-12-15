import * as z from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { User } from "@/schemas/authSchema";

interface AuthState {
  token: string | undefined;
  user: User | undefined;
  signIn: (token: string, user: User) => void;
  setUser: (user: User) => void;
  signOut: () => void;
}

const savedSchema = z.object({ token: z.string().min(1) });

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: undefined,
      user: undefined,
      signIn: (token, user) => set({ token, user }),
      setUser: (user) => set({ user }),
      signOut: () => set({ token: undefined, user: undefined }),
    }),
    {
      name: "officemate.auth",
      partialize: (state) => ({ token: state.token }),
      merge: (saved, current) => ({ ...current, token: savedSchema.safeParse(saved).data?.token }),
    },
  ),
);
