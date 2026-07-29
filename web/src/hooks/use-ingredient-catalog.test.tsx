import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useIngredientCatalog } from "./use-ingredient-catalog";

const { getMock, readCachedIngredientsMock, writeIngredientCacheMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  readCachedIngredientsMock: vi.fn(),
  writeIngredientCacheMock: vi.fn(),
}));

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: { accessToken: string | null }) => unknown) =>
    selector({ accessToken: "test-token" }),
}));

vi.mock("@/offline", () => ({
  readCachedIngredients: readCachedIngredientsMock,
  writeIngredientCache: writeIngredientCacheMock,
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

const CACHED = [{ id: "1", name: "Cached Gin", parent_id: null, category: "Spirit", description: null }];
const FETCHED = [
  { id: "1", name: "Cached Gin", parent_id: null, category: "Spirit", description: null },
  { id: "2", name: "Fresh Vodka", parent_id: null, category: "Spirit", description: null },
];

describe("useIngredientCatalog", () => {
  beforeEach(() => {
    getMock.mockReset();
    readCachedIngredientsMock.mockReset();
    writeIngredientCacheMock.mockReset();
  });

  it("serves the Dexie cache instantly, then reconciles with the network fetch", async () => {
    readCachedIngredientsMock.mockResolvedValue(CACHED);
    let resolveNetwork: (v: unknown) => void = () => {};
    getMock.mockReturnValue(
      new Promise((resolve) => {
        resolveNetwork = resolve;
      }),
    );

    const { result } = renderHook(() => useIngredientCatalog(), { wrapper });

    await waitFor(() => expect(result.current.ingredients).toEqual(CACHED));
    expect(result.current.isReconciling).toBe(true);

    resolveNetwork({ data: FETCHED, error: undefined });

    await waitFor(() => expect(result.current.ingredients).toEqual(FETCHED));
    expect(result.current.isReconciling).toBe(false);
    expect(writeIngredientCacheMock).toHaveBeenCalledWith(FETCHED);
  });

  it("is ready once the cache check completes, even before the network resolves", async () => {
    readCachedIngredientsMock.mockResolvedValue([]);
    getMock.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useIngredientCatalog(), { wrapper });

    await waitFor(() => expect(result.current.isReady).toBe(true));
    expect(result.current.isReconciling).toBe(true);
  });
});
