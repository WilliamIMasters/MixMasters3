import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCollectionCocktails } from "./use-collection-cocktails";

const { getMock } = vi.hoisted(() => ({ getMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("useCollectionCocktails", () => {
  beforeEach(() => {
    getMock.mockReset();
  });

  it("searches org-scoped cocktails filtered by collection_id", async () => {
    getMock.mockResolvedValue({ data: { items: [], page: 1 }, error: undefined });

    const { result } = renderHook(() => useCollectionCocktails("org-1", "menu-1", 1), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMock).toHaveBeenCalledWith("/cocktails", {
      params: { query: { scope: "org", org_id: "org-1", collection_id: "menu-1", page: 1 } },
    });
  });

  it("surfaces an error when the request fails", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "boom" } });

    const { result } = renderHook(() => useCollectionCocktails("org-1", "menu-1"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("does not fetch until both orgId and collectionId are present", () => {
    const { result } = renderHook(() => useCollectionCocktails("", "menu-1"), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getMock).not.toHaveBeenCalled();
  });

  it("sends unassigned_only instead of collection_id when collectionId is null", async () => {
    getMock.mockResolvedValue({ data: { items: [], page: 1 }, error: undefined });

    const { result } = renderHook(() => useCollectionCocktails("org-1", null, 1), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMock).toHaveBeenCalledWith("/cocktails", {
      params: { query: { scope: "org", org_id: "org-1", unassigned_only: true, page: 1 } },
    });
  });

  it("still fetches when collectionId is null, unlike an empty string", () => {
    const { result } = renderHook(() => useCollectionCocktails("org-1", null), { wrapper });

    expect(result.current.fetchStatus).not.toBe("idle");
  });
});
