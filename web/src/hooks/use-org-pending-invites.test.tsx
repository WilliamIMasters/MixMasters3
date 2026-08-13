import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useOrgPendingInvites } from "./use-org-pending-invites";

const { getMock } = vi.hoisted(() => ({ getMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("useOrgPendingInvites", () => {
  beforeEach(() => {
    getMock.mockReset();
  });

  it("returns pending invites from GET /orgs/{org_id}/invites with the page param", async () => {
    getMock.mockResolvedValue({
      data: [{ id: "inv-1", invited_user_id: "u2", invited_username: "bob", created_at: "2026-01-01T00:00:00Z" }],
      error: undefined,
    });

    const { result } = renderHook(() => useOrgPendingInvites("org-1", 2), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([
      { id: "inv-1", invited_user_id: "u2", invited_username: "bob", created_at: "2026-01-01T00:00:00Z" },
    ]);
    expect(getMock).toHaveBeenCalledWith("/orgs/{org_id}/invites", {
      params: { path: { org_id: "org-1" }, query: { page: 2 } },
    });
  });

  it("surfaces an error when the request fails", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "boom" } });

    const { result } = renderHook(() => useOrgPendingInvites("org-1"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("does not fetch when orgId is empty", () => {
    const { result } = renderHook(() => useOrgPendingInvites(""), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getMock).not.toHaveBeenCalled();
  });
});
