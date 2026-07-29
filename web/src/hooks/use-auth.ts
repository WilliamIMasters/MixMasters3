"use client";

import { useCallback } from "react";

import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";

function errorMessage(error: unknown): string | undefined {
  if (
    error &&
    typeof error === "object" &&
    "error" in error &&
    typeof (error as { error: unknown }).error === "string"
  ) {
    return (error as { error: string }).error;
  }
  return undefined;
}

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.clearSession);

  const register = useCallback(
    async (input: { email: string; username: string; password: string }) => {
      const { data, error } = await apiClient.POST("/auth/register", { body: input });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Registration failed");
      }
      setSession({
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        user: data.user,
      });
    },
    [setSession],
  );

  const login = useCallback(
    async (input: { email: string; password: string }) => {
      const { data, error } = await apiClient.POST("/auth/login", { body: input });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Login failed");
      }
      setSession({
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        user: data.user,
      });
    },
    [setSession],
  );

  const logout = useCallback(async () => {
    const { refreshToken } = useAuthStore.getState();
    if (refreshToken) {
      await apiClient
        .POST("/auth/logout", { body: { refresh_token: refreshToken } })
        .catch(() => undefined);
    }
    clearSession();
  }, [clearSession]);

  return {
    user,
    isAuthenticated: Boolean(accessToken),
    register,
    login,
    logout,
  };
}
