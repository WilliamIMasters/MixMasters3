import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useUpdateMemberRole } from "./use-update-member-role";

const { patchMock } = vi.hoisted(() => ({ patchMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { PATCH: patchMock },
}));

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function wrapperFor(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useUpdateMemberRole", () => {
  beforeEach(() => {
    patchMock.mockReset();
  });

  it("PATCHes the member's role", async () => {
    patchMock.mockResolvedValue({
      data: { user_id: "u2", role: "supervisor", joined_at: "t" },
      error: undefined,
    });
    const queryClient = makeClient();

    const { result } = renderHook(() => useUpdateMemberRole("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ userId: "u2", role: "supervisor" });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(patchMock).toHaveBeenCalledWith("/orgs/{org_id}/members/{user_id}", {
      params: { path: { org_id: "org-1", user_id: "u2" } },
      body: { role: "supervisor" },
    });
  });

  it("invalidates the org's member list on success", async () => {
    patchMock.mockResolvedValue({
      data: { user_id: "u2", role: "supervisor", joined_at: "t" },
      error: undefined,
    });
    const queryClient = makeClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useUpdateMemberRole("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ userId: "u2", role: "supervisor" });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["orgs", "detail", "org-1", "members"] });
  });

  it("surfaces an error message on failure (e.g. target is the org's owner)", async () => {
    patchMock.mockResolvedValue({ data: undefined, error: { error: "target is the org's owner" } });
    const queryClient = makeClient();

    const { result } = renderHook(() => useUpdateMemberRole("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ userId: "owner-1", role: "bartender" });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("target is the org's owner");
  });
});
