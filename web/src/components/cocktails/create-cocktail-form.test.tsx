import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CreateCocktailForm } from "./create-cocktail-form";

const { mutateAsyncMock, pushMock, resetDraftMock } = vi.hoisted(() => ({
  mutateAsyncMock: vi.fn().mockResolvedValue({ id: "new-cocktail-id" }),
  pushMock: vi.fn(),
  resetDraftMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("@/hooks/use-create-cocktail", () => ({
  useCreateCocktail: () => ({ mutateAsync: mutateAsyncMock, isPending: false }),
}));

vi.mock("@/hooks/use-current-role", () => ({
  useCurrentRole: () => null,
}));

vi.mock("@/hooks/use-my-orgs", () => ({
  useMyOrgs: () => ({ data: [] }),
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: { currentOrgId: string | null }) => unknown) =>
    selector({ currentOrgId: null }),
}));

vi.mock("@/lib/create-cocktail-draft-store", () => ({
  useCreateCocktailDraftStore: (
    selector: (s: {
      draft: { name: string; tags: string[]; ownerContext: { kind: "personal" }; ingredients: never[] };
      setDraft: () => void;
      resetDraft: () => void;
    }) => unknown,
  ) =>
    selector({
      draft: { name: "", tags: [], ownerContext: { kind: "personal" }, ingredients: [] },
      setDraft: vi.fn(),
      resetDraft: resetDraftMock,
    }),
}));

vi.mock("@/hooks/use-ingredient-search", () => ({
  useIngredientSearch: () => ({
    results: [{ id: "11111111-1111-4111-8111-111111111111", name: "Bourbon", parent_id: null, category: "Spirit", description: null }],
    hasCatalogData: true,
  }),
}));

describe("CreateCocktailForm", () => {
  it("submits a minimal valid spec built entirely via the rendered form", async () => {
    const user = userEvent.setup();
    render(<CreateCocktailForm />);

    await user.type(screen.getByLabelText("Name"), "Old Fashioned");

    await user.click(screen.getByRole("button", { name: "Add ingredient line" }));
    await user.type(screen.getByLabelText("Search ingredient for line 1"), "Bourbon");
    await user.click(await screen.findByText("Bourbon"));

    await user.type(screen.getByLabelText("Qty"), "60");
    await user.type(screen.getByLabelText("Unit"), "ml");

    await user.click(screen.getByRole("button", { name: "Save cocktail" }));

    await waitFor(() => expect(mutateAsyncMock).toHaveBeenCalledTimes(1));
    expect(mutateAsyncMock).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Old Fashioned",
        org_id: null,
        ingredients: [
          expect.objectContaining({ ingredient_id: "11111111-1111-4111-8111-111111111111", qty: "60", unit: "ml", order_index: 0 }),
        ],
      }),
    );
    expect(resetDraftMock).toHaveBeenCalled();
    expect(pushMock).toHaveBeenCalledWith("/");
  });
});
