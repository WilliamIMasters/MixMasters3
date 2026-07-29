import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useMyOrgs } from "./use-my-orgs";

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

describe("useMyOrgs", () => {
  beforeEach(() => {
    getMock.mockReset();
  });

  it("returns the orgs from GET /orgs/mine", async () => {
    getMock.mockResolvedValue({
      data: [{ org_id: "1", org_name: "Test Bar", role: "manager" }],
      error: undefined,
    });

    const { result } = renderHook(() => useMyOrgs(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([{ org_id: "1", org_name: "Test Bar", role: "manager" }]);
    expect(getMock).toHaveBeenCalledWith("/orgs/mine");
  });

  it("surfaces an error when the request fails", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "boom" } });

    const { result } = renderHook(() => useMyOrgs(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
