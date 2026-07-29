import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { components } from "@/generated";

export type SessionUser = components["schemas"]["UserResponse"];

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: SessionUser | null;
  currentOrgId: string | null;
  setSession: (session: {
    accessToken: string;
    refreshToken: string;
    user: SessionUser;
  }) => void;
  setTokens: (tokens: { accessToken: string; refreshToken: string }) => void;
  setCurrentOrgId: (orgId: string | null) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      currentOrgId: null,
      setSession: ({ accessToken, refreshToken, user }) =>
        set({ accessToken, refreshToken, user }),
      setTokens: ({ accessToken, refreshToken }) => set({ accessToken, refreshToken }),
      setCurrentOrgId: (currentOrgId) => set({ currentOrgId }),
      clearSession: () =>
        set({ accessToken: null, refreshToken: null, user: null, currentOrgId: null }),
    }),
    {
      name: "cocktail-spec-auth",
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        currentOrgId: state.currentOrgId,
      }),
    },
  ),
);
