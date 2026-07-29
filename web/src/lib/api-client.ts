import createClient from "openapi-fetch";

import type { paths } from "@/generated";
import { useAuthStore } from "@/lib/auth-store";

export const apiClient = createClient<paths>({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080",
});

// Concurrent 401s share one in-flight refresh rather than each independently
// racing the rotate-on-use /auth/refresh endpoint (the second call would
// otherwise present a token the first call already rotated out).
let refreshPromise: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  const { refreshToken } = useAuthStore.getState();
  if (!refreshToken) {
    return false;
  }

  const { data, error } = await apiClient.POST("/auth/refresh", {
    body: { refresh_token: refreshToken },
  });
  if (error || !data) {
    useAuthStore.getState().clearSession();
    return false;
  }

  useAuthStore
    .getState()
    .setTokens({ accessToken: data.access_token, refreshToken: data.refresh_token });
  return true;
}

apiClient.use({
  onRequest({ request }) {
    const { accessToken } = useAuthStore.getState();
    if (accessToken) {
      request.headers.set("Authorization", `Bearer ${accessToken}`);
    }
    return request;
  },
  async onResponse({ request, response }) {
    if (response.status !== 401 || request.url.includes("/auth/")) {
      return response;
    }

    refreshPromise ??= refreshSession().finally(() => {
      refreshPromise = null;
    });
    const refreshed = await refreshPromise;
    if (!refreshed) {
      return response;
    }

    const { accessToken } = useAuthStore.getState();
    request.headers.set("Authorization", `Bearer ${accessToken}`);
    return fetch(request);
  },
});
