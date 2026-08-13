import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useRemoveMember } from "./use-remove-member";

const { deleteMock } = vi.hoisted(() => ({ deleteMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { DELETE: deleteMock },
}));

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function wrapperFor(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useRemoveMember", () => {
  beforeEach(() => {
    deleteMock.mockReset();
  });

  it("DELETEs the member", async () => {
    deleteMock.mockResolvedValue({ error: undefined });
    const queryClient = makeClient();

    const { result } = renderHook(() => useRemoveMember("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("u2");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(deleteMock).toHaveBeenCalledWith("/orgs/{org_id}/members/{user_id}", {
      params: { path: { org_id: "org-1", user_id: "u2" } },
    });
  });

  it("invalidates the member list and org summary on success", async () => {
    deleteMock.mockResolvedValue({ error: undefined });
    const queryClient = makeClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useRemoveMember("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("u2");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["orgs", "detail", "org-1", "members"] });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["orgs", "summary"] });
  });

  it("surfaces an error message on failure (e.g. target is the org's owner)", async () => {
    deleteMock.mockResolvedValue({ error: { error: "target is the org's owner" } });
    const queryClient = makeClient();

    const { result } = renderHook(() => useRemoveMember("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("owner-1");

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("target is the org's owner");
  });
});
