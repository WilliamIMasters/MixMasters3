import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useMyInvites } from "./use-my-invites";

const { getMock } = vi.hoisted(() => ({ getMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: { accessToken: string | null }) => unknown) =>
    selector({ accessToken: "test-token" }),
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("useMyInvites", () => {
  beforeEach(() => {
    getMock.mockReset();
  });

  it("returns the pending invites from GET /orgs/invites/mine", async () => {
    getMock.mockResolvedValue({
      data: [
        {
          id: "inv-1",
          org_id: "org-1",
          org_name: "Test Bar",
          invited_by_username: "alice",
          created_at: "2026-01-01T00:00:00Z",
        },
      ],
      error: undefined,
    });

    const { result } = renderHook(() => useMyInvites(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([
      {
        id: "inv-1",
        org_id: "org-1",
        org_name: "Test Bar",
        invited_by_username: "alice",
        created_at: "2026-01-01T00:00:00Z",
      },
    ]);
    expect(getMock).toHaveBeenCalledWith("/orgs/invites/mine");
  });

  it("surfaces an error when the request fails", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "boom" } });

    const { result } = renderHook(() => useMyInvites(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
