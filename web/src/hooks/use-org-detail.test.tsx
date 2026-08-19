import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import { useOrgDetail } from "./use-org-detail";

type OrgDetail = components["schemas"]["OrgDetailResponse"];

const { getMock, readCachedOrgDetailMock, writeOrgDetailCacheMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  readCachedOrgDetailMock: vi.fn(),
  writeOrgDetailCacheMock: vi.fn(),
}));

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

vi.mock("@/offline", () => ({
  readCachedOrgDetail: readCachedOrgDetailMock,
  writeOrgDetailCache: writeOrgDetailCacheMock,
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

function detail(id: string, name: string): OrgDetail {
  return {
    id,
    name,
    description: "A bar",
    invite_code: "ABC123",
    created_at: "2026-01-01T00:00:00Z",
    owner_id: "u1",
    member_count: 8,
    menu_count: 3,
    unassigned_cocktail_count: 0,
  };
}

describe("useOrgDetail", () => {
  beforeEach(() => {
    getMock.mockReset();
    readCachedOrgDetailMock.mockReset();
    writeOrgDetailCacheMock.mockReset();
    readCachedOrgDetailMock.mockResolvedValue(null);
  });

  it("returns the org detail from GET /orgs/{org_id}", async () => {
    getMock.mockResolvedValue({ data: detail("org-1", "Test Bar"), error: undefined });

    const { result } = renderHook(() => useOrgDetail("org-1"), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.name).toBe("Test Bar");
    expect(getMock).toHaveBeenCalledWith("/orgs/{org_id}", {
      params: { path: { org_id: "org-1" } },
    });
  });

  it("surfaces an error when the request fails", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "boom" } });

    const { result } = renderHook(() => useOrgDetail("org-1"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("does not fetch when orgId is empty", () => {
    const { result } = renderHook(() => useOrgDetail(""), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getMock).not.toHaveBeenCalled();
  });

  it("writes through to the Dexie cache on a successful fetch", async () => {
    const org = detail("org-1", "Test Bar");
    getMock.mockResolvedValue({ data: org, error: undefined });

    renderHook(() => useOrgDetail("org-1"), { wrapper });

    await waitFor(() => expect(writeOrgDetailCacheMock).toHaveBeenCalledWith(org));
  });

  it("serves the Dexie cache once the network call actually fails", async () => {
    const cached = detail("org-1", "Cached Bar");
    readCachedOrgDetailMock.mockResolvedValue(cached);
    getMock.mockResolvedValue({ data: undefined, error: { error: "network unreachable" } });

    const { result } = renderHook(() => useOrgDetail("org-1"), { wrapper });

    await waitFor(() => expect(result.current.isServingFromCache).toBe(true));
    expect(result.current.org).toEqual(cached);
    expect(result.current.isReady).toBe(true);
  });

  it("does NOT serve the cache while the network call is merely pending, not yet failed", async () => {
    readCachedOrgDetailMock.mockResolvedValue(detail("org-1", "Cached Bar"));
    getMock.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useOrgDetail("org-1"), { wrapper });

    await waitFor(() => expect(readCachedOrgDetailMock).toHaveBeenCalledWith("org-1"));
    await new Promise((r) => setTimeout(r, 20));

    expect(result.current.isServingFromCache).toBe(false);
    expect(result.current.isReady).toBe(false);
    expect(result.current.org).toBeNull();
  });

  it("does not leak a previous org's cached detail while switching orgs mid-flight", async () => {
    // Regression guard for the exact-key-match subtlety in
    // use-cocktail-search.ts: the cache read is tagged with the orgId it
    // was read for, so `org` below must not resolve to org-1's cached
    // detail once the hook has moved on to org-2, even if org-2's own
    // fetch hasn't settled yet.
    readCachedOrgDetailMock.mockResolvedValue(detail("org-1", "Org One"));
    getMock.mockReturnValue(new Promise(() => {}));

    const { result, rerender } = renderHook(({ orgId }: { orgId: string }) => useOrgDetail(orgId), {
      wrapper,
      initialProps: { orgId: "org-1" },
    });

    await waitFor(() => expect(readCachedOrgDetailMock).toHaveBeenCalledWith("org-1"));

    rerender({ orgId: "org-2" });

    await new Promise((r) => setTimeout(r, 20));
    expect(result.current.org).toBeNull();
  });

  it("prefers the network result over the cache once the fetch succeeds", async () => {
    readCachedOrgDetailMock.mockResolvedValue(detail("org-1", "Cached Bar"));
    const fetched = detail("org-1", "Fresh Bar");
    getMock.mockResolvedValue({ data: fetched, error: undefined });

    const { result } = renderHook(() => useOrgDetail("org-1"), { wrapper });

    await waitFor(() => expect(result.current.org).toEqual(fetched));
    expect(result.current.isServingFromCache).toBe(false);
  });
});
