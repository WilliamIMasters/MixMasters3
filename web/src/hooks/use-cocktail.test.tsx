import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCocktail } from "./use-cocktail";

const { getMock } = vi.hoisted(() => ({ getMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: { accessToken: string | null }) => unknown) =>
    selector({ accessToken: "test-token" }),
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("useCocktail", () => {
  beforeEach(() => {
    getMock.mockReset();
  });

  it("calls GET /cocktails/{id} with the id as a path param", async () => {
    const cocktail = { id: "cocktail-1", name: "Old Fashioned" };
    getMock.mockResolvedValue({ data: cocktail, error: undefined });

    const { result } = renderHook(() => useCocktail("cocktail-1"), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMock).toHaveBeenCalledWith("/cocktails/{id}", { params: { path: { id: "cocktail-1" } } });
    expect(result.current.data).toEqual(cocktail);
  });

  it("surfaces an error (e.g. 403/404) without retrying", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "not found" } });

    const { result } = renderHook(() => useCocktail("missing-id"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(getMock).toHaveBeenCalledTimes(1);
  });
});
