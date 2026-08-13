import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCreateOrg } from "./use-create-org";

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

describe("useCreateOrg", () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it("POSTs the org body to /orgs", async () => {
    postMock.mockResolvedValue({
      data: { id: "org-1", name: "Test Bar", description: null, created_at: "t", invite_code: null, owner_id: "u1" },
      error: undefined,
    });
    const queryClient = makeClient();

    const { result } = renderHook(() => useCreateOrg(), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ name: "Test Bar", description: null });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(postMock).toHaveBeenCalledWith("/orgs", { body: { name: "Test Bar", description: null } });
  });

  it("invalidates orgs/summary on success so the new org card appears", async () => {
    postMock.mockResolvedValue({
      data: { id: "org-1", name: "Test Bar", description: null, created_at: "t", invite_code: null, owner_id: "u1" },
      error: undefined,
    });
    const queryClient = makeClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useCreateOrg(), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ name: "Test Bar" });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["orgs", "summary"] });
  });

  it("also invalidates orgs/mine so useCurrentRole/RoleGate see the new membership immediately", async () => {
    // Without this, the QueryClient's 30s staleTime (see lib/query-client.ts)
    // means a user who creates an org and immediately opens its detail page
    // would have every manager-gated control (invite bar, editable role
    // select) incorrectly hidden, reading the pre-creation cached org list.
    postMock.mockResolvedValue({
      data: { id: "org-1", name: "Test Bar", description: null, created_at: "t", invite_code: null, owner_id: "u1" },
      error: undefined,
    });
    const queryClient = makeClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useCreateOrg(), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ name: "Test Bar" });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["orgs", "mine"] });
  });

  it("surfaces an error message on failure", async () => {
    postMock.mockResolvedValue({ data: undefined, error: { error: "name already taken" } });
    const queryClient = makeClient();

    const { result } = renderHook(() => useCreateOrg(), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ name: "" });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("name already taken");
  });
});
