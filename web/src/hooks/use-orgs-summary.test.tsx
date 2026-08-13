import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import { useOrgsSummary } from "./use-orgs-summary";

type OrgSummary = components["schemas"]["OrgSummaryResponse"];

const { getMock, readCachedOrgSummariesMock, writeOrgSummariesCacheMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  readCachedOrgSummariesMock: vi.fn(),
  writeOrgSummariesCacheMock: vi.fn(),
}));

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: { accessToken: string | null }) => unknown) =>
    selector({ accessToken: "test-token" }),
}));

vi.mock("@/offline", () => ({
  readCachedOrgSummaries: readCachedOrgSummariesMock,
  writeOrgSummariesCache: writeOrgSummariesCacheMock,
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

function org(orgId: string, name: string): OrgSummary {
  return { org_id: orgId, org_name: name, role: "manager", member_count: 8, menu_count: 3 };
}

describe("useOrgsSummary", () => {
  beforeEach(() => {
    getMock.mockReset();
    readCachedOrgSummariesMock.mockReset();
    writeOrgSummariesCacheMock.mockReset();
    readCachedOrgSummariesMock.mockResolvedValue(null);
  });

  it("returns the org summaries from GET /orgs/summary", async () => {
    getMock.mockResolvedValue({
      data: [{ org_id: "1", org_name: "Test Bar", role: "manager", member_count: 8, menu_count: 3 }],
      error: undefined,
    });

    const { result } = renderHook(() => useOrgsSummary(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([
      { org_id: "1", org_name: "Test Bar", role: "manager", member_count: 8, menu_count: 3 },
    ]);
    expect(getMock).toHaveBeenCalledWith("/orgs/summary");
  });

  it("surfaces an error when the request fails", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "boom" } });

    const { result } = renderHook(() => useOrgsSummary(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("writes through to the Dexie cache on a successful fetch", async () => {
    const orgs = [org("1", "Test Bar")];
    getMock.mockResolvedValue({ data: orgs, error: undefined });

    renderHook(() => useOrgsSummary(), { wrapper });

    await waitFor(() => expect(writeOrgSummariesCacheMock).toHaveBeenCalledWith(orgs));
  });

  it("serves the Dexie cache once the network call actually fails", async () => {
    const cached = [org("1", "Cached Bar")];
    readCachedOrgSummariesMock.mockResolvedValue(cached);
    getMock.mockResolvedValue({ data: undefined, error: { error: "network unreachable" } });

    const { result } = renderHook(() => useOrgsSummary(), { wrapper });

    await waitFor(() => expect(result.current.isServingFromCache).toBe(true));
    expect(result.current.orgs).toEqual(cached);
    expect(result.current.isReady).toBe(true);
  });

  it("does NOT serve the cache while the network call is merely pending, not yet failed", async () => {
    const cached = [org("1", "Cached Bar")];
    readCachedOrgSummariesMock.mockResolvedValue(cached);
    getMock.mockReturnValue(new Promise(() => {})); // never resolves

    const { result } = renderHook(() => useOrgsSummary(), { wrapper });

    await waitFor(() => expect(readCachedOrgSummariesMock).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 20));

    expect(result.current.isServingFromCache).toBe(false);
    expect(result.current.isReady).toBe(false);
    expect(result.current.orgs).toEqual([]);
  });

  it("prefers the network result over the cache once the fetch succeeds", async () => {
    readCachedOrgSummariesMock.mockResolvedValue([org("1", "Cached Bar")]);
    const fetched = [org("2", "Fresh Bar")];
    getMock.mockResolvedValue({ data: fetched, error: undefined });

    const { result } = renderHook(() => useOrgsSummary(), { wrapper });

    await waitFor(() => expect(result.current.orgs).toEqual(fetched));
    expect(result.current.isServingFromCache).toBe(false);
  });
});
