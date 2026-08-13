import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCreateInvite } from "./use-create-invite";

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

describe("useCreateInvite", () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it("POSTs the invite email to /orgs/{org_id}/invites", async () => {
    postMock.mockResolvedValue({
      data: { id: "inv-1", org_id: "org-1", invited_by: "u1", invited_user_id: "u2", status: "pending", created_at: "t" },
      error: undefined,
    });
    const queryClient = makeClient();

    const { result } = renderHook(() => useCreateInvite("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("new@example.com");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(postMock).toHaveBeenCalledWith("/orgs/{org_id}/invites", {
      params: { path: { org_id: "org-1" } },
      body: { email: "new@example.com" },
    });
  });

  it("invalidates this org's pending invites on success", async () => {
    postMock.mockResolvedValue({
      data: { id: "inv-1", org_id: "org-1", invited_by: "u1", invited_user_id: "u2", status: "pending", created_at: "t" },
      error: undefined,
    });
    const queryClient = makeClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useCreateInvite("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("new@example.com");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["orgs", "detail", "org-1", "invites"] });
  });

  it("surfaces the backend's error message on failure (e.g. duplicate-pending/already-member)", async () => {
    postMock.mockResolvedValue({ data: undefined, error: { error: "already a member" } });
    const queryClient = makeClient();

    const { result } = renderHook(() => useCreateInvite("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("existing@example.com");

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("already a member");
  });
});
