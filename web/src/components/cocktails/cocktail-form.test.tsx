import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { CreateCocktailFormValues } from "@/lib/create-cocktail-schema";

import { CocktailForm } from "./cocktail-form";

const { createMutateAsyncMock, updateMutateAsyncMock, pushMock, resetDraftMock } = vi.hoisted(() => ({
  createMutateAsyncMock: vi.fn().mockResolvedValue({ id: "new-cocktail-id" }),
  updateMutateAsyncMock: vi.fn().mockResolvedValue({ id: "existing-cocktail-id" }),
  pushMock: vi.fn(),
  resetDraftMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("@/hooks/use-create-cocktail", () => ({
  useCreateCocktail: () => ({ mutateAsync: createMutateAsyncMock, isPending: false }),
}));

vi.mock("@/hooks/use-update-cocktail", () => ({
  useUpdateCocktail: () => ({ mutateAsync: updateMutateAsyncMock, isPending: false }),
}));

vi.mock("@/hooks/use-current-role", () => ({
  useCurrentRole: () => null,
}));

vi.mock("@/hooks/use-my-orgs", () => ({
  useMyOrgs: () => ({ data: [{ org_id: "org-1", org_name: "Downtown Bar", role: "manager" }] }),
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

function editValues(overrides: Partial<CreateCocktailFormValues> = {}): CreateCocktailFormValues {
  return {
    name: "Old Fashioned",
    tags: ["classic"],
    ownerContext: { kind: "personal" },
    ingredients: [
      { ingredientId: "11111111-1111-4111-8111-111111111111", ingredientName: "Bourbon", qty: "60", unit: "ml" },
    ],
    ...overrides,
  };
}

describe("CocktailForm create mode", () => {
  beforeEach(() => {
    createMutateAsyncMock.mockClear();
    updateMutateAsyncMock.mockClear();
    pushMock.mockClear();
    resetDraftMock.mockClear();
  });

  it("submits a minimal valid spec built entirely via the rendered form", async () => {
    const user = userEvent.setup();
    render(<CocktailForm mode="create" />);

    await user.type(screen.getByLabelText("Name"), "Old Fashioned");

    await user.click(screen.getByRole("tab", { name: "Ingredients" }));
    await user.click(screen.getByRole("button", { name: "Add ingredient line" }));
    await user.type(screen.getByLabelText("Search ingredient for line 1"), "Bourbon");
    await user.click(await screen.findByText("Bourbon"));

    await user.type(screen.getByLabelText("Qty"), "60");
    await user.type(screen.getByLabelText("Unit"), "ml");

    await user.click(screen.getByRole("button", { name: "Save cocktail" }));

    await waitFor(() => expect(createMutateAsyncMock).toHaveBeenCalledTimes(1));
    expect(createMutateAsyncMock).toHaveBeenCalledWith(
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
    expect(updateMutateAsyncMock).not.toHaveBeenCalled();
  });

  it("shows the array-empty message only with zero lines, not when a line has an empty field", async () => {
    const user = userEvent.setup();
    render(<CocktailForm mode="create" />);

    await user.type(screen.getByLabelText("Name"), "Old Fashioned");
    await user.click(screen.getByRole("button", { name: "Save cocktail" }));
    expect(await screen.findByText("At least one ingredient is required")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Add ingredient line" }));
    await user.click(screen.getByRole("button", { name: "Save cocktail" }));

    await waitFor(() =>
      expect(screen.queryByText("At least one ingredient is required")).not.toBeInTheDocument(),
    );
    // Only Qty -- Unit silently defaults to "ml" instead of erroring.
    expect(screen.getByText("Required")).toBeVisible();
  });

  it("shows the 'Create for' selector, not an edit-mode context line", () => {
    render(<CocktailForm mode="create" />);
    expect(screen.getByText("Create for")).toBeVisible();
    expect(screen.queryByText(/^Editing/)).not.toBeInTheDocument();
  });
});

describe("CocktailForm edit mode", () => {
  beforeEach(() => {
    createMutateAsyncMock.mockClear();
    updateMutateAsyncMock.mockClear();
    pushMock.mockClear();
    resetDraftMock.mockClear();
  });

  it("submits changes via PATCH and redirects to the cocktail's detail page, without touching the draft store", async () => {
    const user = userEvent.setup();
    render(<CocktailForm mode="edit" cocktailId="existing-cocktail-id" initialValues={editValues()} />);

    expect(screen.getByLabelText("Name")).toHaveValue("Old Fashioned");

    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(updateMutateAsyncMock).toHaveBeenCalledTimes(1));
    expect(updateMutateAsyncMock).toHaveBeenCalledWith({
      id: "existing-cocktail-id",
      body: expect.objectContaining({
        name: "Old Fashioned",
        ingredients: [
          expect.objectContaining({ ingredient_id: "11111111-1111-4111-8111-111111111111", qty: "60", unit: "ml" }),
        ],
      }),
    });
    expect(pushMock).toHaveBeenCalledWith("/cocktails/existing-cocktail-id");
    expect(resetDraftMock).not.toHaveBeenCalled();
    expect(createMutateAsyncMock).not.toHaveBeenCalled();
  });

  it("shows a read-only context line instead of an editable owner selector", () => {
    render(
      <CocktailForm
        mode="edit"
        cocktailId="existing-cocktail-id"
        initialValues={editValues({ ownerContext: { kind: "org", orgId: "org-1" } })}
      />,
    );

    expect(screen.getByText("Editing an org spec for Downtown Bar")).toBeVisible();
    expect(screen.queryByText("Create for")).not.toBeInTheDocument();
  });

  it("shows 'Editing a personal spec' for a personal cocktail", () => {
    render(<CocktailForm mode="edit" cocktailId="existing-cocktail-id" initialValues={editValues()} />);
    expect(screen.getByText("Editing a personal spec")).toBeVisible();
  });
});
