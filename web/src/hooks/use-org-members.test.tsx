import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import { useOrgMembers } from "./use-org-members";

type OrgMember = components["schemas"]["OrgMemberResponse"];

const { getMock, readCachedOrgMembersMock, writeOrgMembersCacheMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  readCachedOrgMembersMock: vi.fn(),
  writeOrgMembersCacheMock: vi.fn(),
}));

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

vi.mock("@/offline", () => ({
  readCachedOrgMembers: readCachedOrgMembersMock,
  writeOrgMembersCache: writeOrgMembersCacheMock,
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

function member(userId: string): OrgMember {
  return { user_id: userId, role: "manager", joined_at: "2026-01-01T00:00:00Z" };
}

describe("useOrgMembers", () => {
  beforeEach(() => {
    getMock.mockReset();
    readCachedOrgMembersMock.mockReset();
    writeOrgMembersCacheMock.mockReset();
    readCachedOrgMembersMock.mockResolvedValue(null);
  });

  it("returns the members from GET /orgs/{org_id}/members with the page param", async () => {
    getMock.mockResolvedValue({ data: [member("u1")], error: undefined });

    const { result } = renderHook(() => useOrgMembers("org-1", 2), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([member("u1")]);
    expect(getMock).toHaveBeenCalledWith("/orgs/{org_id}/members", {
      params: { path: { org_id: "org-1" }, query: { page: 2 } },
    });
  });

  it("surfaces an error when the request fails", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "boom" } });

    const { result } = renderHook(() => useOrgMembers("org-1"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("does not fetch when orgId is empty", () => {
    const { result } = renderHook(() => useOrgMembers(""), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getMock).not.toHaveBeenCalled();
  });

  it("writes through to the Dexie cache on a successful page-1 fetch", async () => {
    const members = [member("u1")];
    getMock.mockResolvedValue({ data: members, error: undefined });

    renderHook(() => useOrgMembers("org-1", 1), { wrapper });

    await waitFor(() => expect(writeOrgMembersCacheMock).toHaveBeenCalledWith("org-1", members));
  });

  it("does not read or write the cache for page > 1", async () => {
    getMock.mockResolvedValue({ data: [member("u1")], error: undefined });

    const { result } = renderHook(() => useOrgMembers("org-1", 2), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(readCachedOrgMembersMock).not.toHaveBeenCalled();
    expect(writeOrgMembersCacheMock).not.toHaveBeenCalled();
  });

  it("falls back to an empty/failed result for page > 1 offline, never the page-1 cache", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "network unreachable" } });

    const { result } = renderHook(() => useOrgMembers("org-1", 2), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.isServingFromCache).toBe(false);
    expect(result.current.members).toEqual([]);
  });

  it("serves the page-1 Dexie cache once the network call actually fails", async () => {
    const cached = [member("u1")];
    readCachedOrgMembersMock.mockResolvedValue(cached);
    getMock.mockResolvedValue({ data: undefined, error: { error: "network unreachable" } });

    const { result } = renderHook(() => useOrgMembers("org-1", 1), { wrapper });

    await waitFor(() => expect(result.current.isServingFromCache).toBe(true));
    expect(result.current.members).toEqual(cached);
    expect(result.current.isReady).toBe(true);
  });

  it("does NOT serve the cache while the network call is merely pending, not yet failed", async () => {
    readCachedOrgMembersMock.mockResolvedValue([member("u1")]);
    getMock.mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useOrgMembers("org-1", 1), { wrapper });

    await waitFor(() => expect(readCachedOrgMembersMock).toHaveBeenCalledWith("org-1"));
    await new Promise((r) => setTimeout(r, 20));

    expect(result.current.isServingFromCache).toBe(false);
    expect(result.current.isReady).toBe(false);
    expect(result.current.members).toEqual([]);
  });
});
