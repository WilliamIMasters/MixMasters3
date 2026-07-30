import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { CocktailSearchFilters } from "@/lib/cocktail-search-params";

import { useCocktailSearch } from "./use-cocktail-search";

const { getMock } = vi.hoisted(() => ({ getMock: vi.fn() }));

let authState = { accessToken: "test-token" as string | null, currentOrgId: "org-1" as string | null };

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: typeof authState) => unknown) => selector(authState),
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

const baseFilters: CocktailSearchFilters = {
  scope: "mine",
  must: [],
  can: [],
  page: 1,
};

describe("useCocktailSearch", () => {
  beforeEach(() => {
    getMock.mockReset();
    authState = { accessToken: "test-token", currentOrgId: "org-1" };
  });

  it("calls GET /cocktails with the joined must_include/can_include params", async () => {
    getMock.mockResolvedValue({ data: { items: [], page: 1 }, error: undefined });

    const filters: CocktailSearchFilters = {
      scope: "all",
      name: "Old Fashioned",
      must: ["ing-1", "ing-2"],
      can: ["ing-3"],
      page: 2,
    };

    const { result } = renderHook(() => useCocktailSearch(filters), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMock).toHaveBeenCalledWith("/cocktails", {
      params: {
        query: {
          scope: "all",
          org_id: undefined,
          name: "Old Fashioned",
          glassware: undefined,
          method: undefined,
          tag: undefined,
          ingredient: undefined,
          must_include: "ing-1,ing-2",
          can_include: "ing-3",
          page: 2,
        },
      },
    });
  });

  it("never calls GET when scope=org and currentOrgId is null", () => {
    authState = { accessToken: "test-token", currentOrgId: null };
    const filters: CocktailSearchFilters = { ...baseFilters, scope: "org" };

    renderHook(() => useCocktailSearch(filters), { wrapper });

    expect(getMock).not.toHaveBeenCalled();
  });

  it("surfaces an error when the request fails", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "boom" } });

    const { result } = renderHook(() => useCocktailSearch(baseFilters), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
