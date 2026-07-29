import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCreateCocktail } from "./use-create-cocktail";

const { postMock } = vi.hoisted(() => ({ postMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { POST: postMock },
}));

const BODY = {
  name: "Old Fashioned",
  tags: [],
  ingredients: [{ ingredient_id: "1", qty: "60", unit: "ml", order_index: 0 }],
};

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("useCreateCocktail", () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it("posts the request body and returns the created cocktail", async () => {
    const created = { id: "abc", ...BODY };
    postMock.mockResolvedValue({ data: created, error: undefined });

    const { result } = renderHook(() => useCreateCocktail(), { wrapper });
    result.current.mutate(BODY as never);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(postMock).toHaveBeenCalledWith("/cocktails", { body: BODY });
    expect(result.current.data).toEqual(created);
  });

  it("surfaces an error when the request fails", async () => {
    postMock.mockResolvedValue({ data: undefined, error: { error: "boom" } });

    const { result } = renderHook(() => useCreateCocktail(), { wrapper });
    result.current.mutate(BODY as never);

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("boom");
  });

  it("invalidates the cocktails queries on success", async () => {
    postMock.mockResolvedValue({ data: { id: "abc", ...BODY }, error: undefined });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useCreateCocktail(), {
      wrapper: ({ children }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>,
    });
    result.current.mutate(BODY as never);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["cocktails"] });
  });
});
