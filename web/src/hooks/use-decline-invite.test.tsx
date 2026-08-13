import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDeclineInvite } from "./use-decline-invite";

const { postMock } = vi.hoisted(() => ({ postMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { POST: postMock },
}));

const INVITES = [
  { id: "inv-1", org_id: "org-1", org_name: "Test Bar", invited_by_username: "alice", created_at: "t" },
  { id: "inv-2", org_id: "org-2", org_name: "Other Bar", invited_by_username: "bob", created_at: "t" },
];

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function wrapperFor(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useDeclineInvite", () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it("POSTs the decline endpoint with the invite id as a path param", async () => {
    postMock.mockResolvedValue({
      data: { id: "inv-1", org_id: "org-1", invited_by: "u1", invited_user_id: "u2", status: "declined", created_at: "t" },
      error: undefined,
    });
    const queryClient = makeClient();

    const { result } = renderHook(() => useDeclineInvite(), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("inv-1");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(postMock).toHaveBeenCalledWith("/orgs/invites/{invite_id}/decline", {
      params: { path: { invite_id: "inv-1" } },
    });
  });

  it("optimistically removes the declined invite from the invites/mine cache", async () => {
    postMock.mockResolvedValue({
      data: { id: "inv-1", org_id: "org-1", invited_by: "u1", invited_user_id: "u2", status: "declined", created_at: "t" },
      error: undefined,
    });
    const queryClient = makeClient();
    queryClient.setQueryData(["orgs", "invites", "mine"], INVITES);

    const { result } = renderHook(() => useDeclineInvite(), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("inv-1");

    await waitFor(() =>
      expect(queryClient.getQueryData(["orgs", "invites", "mine"])).toEqual([INVITES[1]])
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });

  it("rolls back the optimistic removal and surfaces an inline error on failure", async () => {
    postMock.mockResolvedValue({ data: undefined, error: { error: "invite already actioned" } });
    const queryClient = makeClient();
    queryClient.setQueryData(["orgs", "invites", "mine"], INVITES);

    const { result } = renderHook(() => useDeclineInvite(), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("inv-1");

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("invite already actioned");
    expect(queryClient.getQueryData(["orgs", "invites", "mine"])).toEqual(INVITES);
  });
});
