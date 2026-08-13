import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import { useOrgCollections } from "./use-org-collections";

type MenuListItem = components["schemas"]["MenuListItemResponse"];

const { getMock, readCachedOrgCollectionsMock, writeOrgCollectionsCacheMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  readCachedOrgCollectionsMock: vi.fn(),
  writeOrgCollectionsCacheMock: vi.fn(),
}));

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

vi.mock("@/offline", () => ({
  readCachedOrgCollections: readCachedOrgCollectionsMock,
  writeOrgCollectionsCache: writeOrgCollectionsCacheMock,
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

function menu(id: string): MenuListItem {
  return { id, name: "Classics", description: null, org_id: "org-1", cocktail_count: 0, created_at: "t" };
}

describe("useOrgCollections", () => {
  beforeEach(() => {
    getMock.mockReset();
    readCachedOrgCollectionsMock.mockReset();
    writeOrgCollectionsCacheMock.mockReset();
    readCachedOrgCollectionsMock.mockResolvedValue(null);
  });

  it("returns the collections from GET /orgs/{org_id}/collections with the page param", async () => {
    getMock.mockResolvedValue({ data: [menu("c1")], error: undefined });

    const { result } = renderHook(() => useOrgCollections("org-1", 1), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([menu("c1")]);
    expect(getMock).toHaveBeenCalledWith("/orgs/{org_id}/collections", {
      params: { path: { org_id: "org-1" }, query: { page: 1 } },
    });
  });

  it("surfaces an error when the request fails", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "boom" } });

    const { result } = renderHook(() => useOrgCollections("org-1"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("does not fetch when orgId is empty", () => {
    const { result } = renderHook(() => useOrgCollections(""), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getMock).not.toHaveBeenCalled();
  });

  it("writes through to the Dexie cache on a successful page-1 fetch", async () => {
    const menus = [menu("c1")];
    getMock.mockResolvedValue({ data: menus, error: undefined });

    renderHook(() => useOrgCollections("org-1", 1), { wrapper });

    await waitFor(() => expect(writeOrgCollectionsCacheMock).toHaveBeenCalledWith("org-1", menus));
  });

  it("does not read or write the cache for page > 1", async () => {
    getMock.mockResolvedValue({ data: [menu("c1")], error: undefined });

    const { result } = renderHook(() => useOrgCollections("org-1", 2), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(readCachedOrgCollectionsMock).not.toHaveBeenCalled();
    expect(writeOrgCollectionsCacheMock).not.toHaveBeenCalled();
  });

  it("falls back to an empty/failed result for page > 1 offline, never the page-1 cache", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "network unreachable" } });

    const { result } = renderHook(() => useOrgCollections("org-1", 2), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.isServingFromCache).toBe(false);
    expect(result.current.menus).toEqual([]);
  });

  it("serves the page-1 Dexie cache once the network call actually fails", async () => {
    const cached = [menu("c1")];
    readCachedOrgCollectionsMock.mockResolvedValue(cached);
    getMock.mockResolvedValue({ data: undefined, error: { error: "network unreachable" } });

    const { result } = renderHook(() => useOrgCollections("org-1", 1), { wrapper });

    await waitFor(() => expect(result.current.isServingFromCache).toBe(true));
    expect(result.current.menus).toEqual(cached);
    expect(result.current.isReady).toBe(true);
  });

  it("does NOT serve the cache while the network call is merely pending, not yet failed", async () => {
    readCachedOrgCollectionsMock.mockResolvedValue([menu("c1")]);
    getMock.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useOrgCollections("org-1", 1), { wrapper });

    await waitFor(() => expect(readCachedOrgCollectionsMock).toHaveBeenCalledWith("org-1"));
    await new Promise((r) => setTimeout(r, 20));

    expect(result.current.isServingFromCache).toBe(false);
    expect(result.current.isReady).toBe(false);
    expect(result.current.menus).toEqual([]);
  });
});
