import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useTransferOwnership } from "./use-transfer-ownership";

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

describe("useTransferOwnership", () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it("POSTs the new owner's user id", async () => {
    postMock.mockResolvedValue({
      data: { id: "org-1", name: "Test Bar", description: null, created_at: "t", invite_code: null, owner_id: "u2" },
      error: undefined,
    });
    const queryClient = makeClient();

    const { result } = renderHook(() => useTransferOwnership("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("u2");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(postMock).toHaveBeenCalledWith("/orgs/{org_id}/transfer-ownership", {
      params: { path: { org_id: "org-1" } },
      body: { new_owner_user_id: "u2" },
    });
  });

  it("invalidates the org detail and member list on success", async () => {
    postMock.mockResolvedValue({
      data: { id: "org-1", name: "Test Bar", description: null, created_at: "t", invite_code: null, owner_id: "u2" },
      error: undefined,
    });
    const queryClient = makeClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useTransferOwnership("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("u2");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["orgs", "detail", "org-1"] });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["orgs", "detail", "org-1", "members"] });
  });

  it("surfaces an error message on failure (e.g. caller is not the owner)", async () => {
    postMock.mockResolvedValue({ data: undefined, error: { error: "caller is not the owner" } });
    const queryClient = makeClient();

    const { result } = renderHook(() => useTransferOwnership("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("u2");

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("caller is not the owner");
  });
});
