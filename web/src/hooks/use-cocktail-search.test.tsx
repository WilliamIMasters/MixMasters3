import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";
import type { CocktailSearchFilters } from "@/lib/cocktail-search-params";

import { useCocktailSearch } from "./use-cocktail-search";

type CocktailResult = components["schemas"]["CocktailResponse"];

const { getMock, readCachedCocktailSearchMock, writeCocktailSearchCacheMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  readCachedCocktailSearchMock: vi.fn(),
  writeCocktailSearchCacheMock: vi.fn(),
}));

let authState = { accessToken: "test-token" as string | null, currentOrgId: "org-1" as string | null };

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: typeof authState) => unknown) => selector(authState),
}));

vi.mock("@/offline", () => ({
  readCachedCocktailSearch: readCachedCocktailSearchMock,
  writeCocktailSearchCache: writeCocktailSearchCacheMock,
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

function cocktail(id: string, name: string): CocktailResult {
  return {
    id,
    name,
    tags: [],
    ingredients: [],
    is_classic: false,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
}

describe("useCocktailSearch", () => {
  beforeEach(() => {
    getMock.mockReset();
    readCachedCocktailSearchMock.mockReset();
    writeCocktailSearchCacheMock.mockReset();
    readCachedCocktailSearchMock.mockResolvedValue(null);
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
    expect(readCachedCocktailSearchMock).not.toHaveBeenCalled();
  });

  it("surfaces an error when the request fails", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "boom" } });

    const { result } = renderHook(() => useCocktailSearch(baseFilters), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("serves the Dexie cache once the network call actually fails, for a default-browse fetch", async () => {
    const cached = [cocktail("1", "Cached Drink")];
    readCachedCocktailSearchMock.mockResolvedValue(cached);
    getMock.mockResolvedValue({ data: undefined, error: { error: "network unreachable" } });

    const { result } = renderHook(() => useCocktailSearch(baseFilters), { wrapper });

    await waitFor(() => expect(readCachedCocktailSearchMock).toHaveBeenCalledWith("mine"));
    await waitFor(() => expect(result.current.isServingFromCache).toBe(true));
    expect(result.current.items).toEqual(cached);
    expect(result.current.isReady).toBe(true);
  });

  it("does NOT serve the cache (or show offline) while the network call is merely pending, not yet failed", async () => {
    // Regression test: isServingFromCache used to be `!query.isSuccess`,
    // which is true for *any* non-success state including ordinary
    // in-flight loading -- falsely showing "offline" and disabling every
    // filter/scope control on every normal search, worst the slower the
    // API. A cache entry existing must not matter until the request
    // actually fails.
    const cached = [cocktail("1", "Cached Drink")];
    readCachedCocktailSearchMock.mockResolvedValue(cached);
    getMock.mockReturnValue(new Promise(() => {})); // never resolves -- permanently pending

    const { result } = renderHook(() => useCocktailSearch(baseFilters), { wrapper });

    await waitFor(() => expect(readCachedCocktailSearchMock).toHaveBeenCalledWith("mine"));
    // Give the (never-resolving) query a moment to settle into its pending
    // state and the cache-read effect to land, so this isn't just "hasn't
    // run yet" passing by accident.
    await new Promise((r) => setTimeout(r, 20));

    expect(result.current.isServingFromCache).toBe(false);
    expect(result.current.isReady).toBe(false);
    expect(result.current.items).toEqual([]);
  });

  it("prefers the network result over the cache once the fetch succeeds", async () => {
    readCachedCocktailSearchMock.mockResolvedValue([cocktail("1", "Cached Drink")]);
    const fetched = [cocktail("2", "Fresh Drink")];
    getMock.mockResolvedValue({ data: { items: fetched, page: 1 }, error: undefined });

    const { result } = renderHook(() => useCocktailSearch(baseFilters), { wrapper });

    await waitFor(() => expect(result.current.items).toEqual(fetched));
    expect(result.current.isServingFromCache).toBe(false);
    expect(writeCocktailSearchCacheMock).toHaveBeenCalledWith("mine", fetched);
  });

  it("does not write through or read from the cache for a filtered (non-default-browse) search", async () => {
    getMock.mockResolvedValue({ data: { items: [cocktail("1", "X")], page: 1 }, error: undefined });
    const filters: CocktailSearchFilters = { ...baseFilters, name: "Martini" };

    const { result } = renderHook(() => useCocktailSearch(filters), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(readCachedCocktailSearchMock).not.toHaveBeenCalled();
    expect(writeCocktailSearchCacheMock).not.toHaveBeenCalled();
  });
});
