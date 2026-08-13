import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCreateMenu } from "./use-create-menu";

const { postMock } = vi.hoisted(() => ({ postMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { POST: postMock },
}));

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function wrapperFor(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

const CREATED_MENU = {
  id: "menu-1",
  org_id: "org-1",
  name: "Classics",
  description: null,
  created_at: "2026-01-01T00:00:00Z",
};

describe("useCreateMenu", () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it("POSTs the menu body to /orgs/{org_id}/collections", async () => {
    postMock.mockResolvedValue({ data: CREATED_MENU, error: undefined });
    const queryClient = makeClient();

    const { result } = renderHook(() => useCreateMenu("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ name: "Classics", description: null });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(postMock).toHaveBeenCalledWith("/orgs/{org_id}/collections", {
      params: { path: { org_id: "org-1" } },
      body: { name: "Classics", description: null },
    });
  });

  it("surfaces an error message on failure", async () => {
    postMock.mockResolvedValue({ data: undefined, error: { error: "name required" } });
    const queryClient = makeClient();

    const { result } = renderHook(() => useCreateMenu("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ name: "" });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("name required");
  });

  it("invalidates every cached page of this org's collections on success", async () => {
    postMock.mockResolvedValue({ data: CREATED_MENU, error: undefined });
    const queryClient = makeClient();

    // Seed the cache the way `useOrgCollections` actually populates it --
    // full key including the `page` element -- so this test proves the
    // partial-key invalidate in the hook really does bust page-suffixed
    // entries, not just an exact-match key that would never occur in
    // practice.
    queryClient.setQueryData(["orgs", "detail", "org-1", "collections", 1], []);
    queryClient.setQueryData(["orgs", "detail", "org-1", "collections", 2], []);
    // A different org's cache entry must be left untouched.
    queryClient.setQueryData(["orgs", "detail", "org-2", "collections", 1], []);

    const { result } = renderHook(() => useCreateMenu("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ name: "Classics", description: null });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(queryClient.getQueryState(["orgs", "detail", "org-1", "collections", 1])?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(["orgs", "detail", "org-1", "collections", 2])?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(["orgs", "detail", "org-2", "collections", 1])?.isInvalidated).toBe(false);
  });
});
