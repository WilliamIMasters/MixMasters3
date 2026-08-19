import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { CreateCocktailFormValues } from "@/lib/create-cocktail-schema";

import { CocktailForm } from "./cocktail-form";

const {
  createMutateAsyncMock,
  updateMutateAsyncMock,
  pushMock,
  replaceMock,
  resetDraftMock,
  useMyOrgsMock,
  useOrgCollectionsMock,
} = vi.hoisted(() => ({
  createMutateAsyncMock: vi.fn().mockResolvedValue({ id: "new-cocktail-id" }),
  updateMutateAsyncMock: vi.fn().mockResolvedValue({ id: "existing-cocktail-id" }),
  pushMock: vi.fn(),
  replaceMock: vi.fn(),
  resetDraftMock: vi.fn(),
  useMyOrgsMock: vi.fn(() => ({ data: [{ org_id: "33333333-3333-4333-8333-333333333333", org_name: "Downtown Bar", role: "manager" }] })),
  useOrgCollectionsMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, replace: replaceMock }),
}));

vi.mock("@/hooks/use-create-cocktail", () => ({
  useCreateCocktail: () => ({ mutateAsync: createMutateAsyncMock, isPending: false }),
}));

vi.mock("@/hooks/use-update-cocktail", () => ({
  useUpdateCocktail: () => ({ mutateAsync: updateMutateAsyncMock, isPending: false }),
}));

vi.mock("@/hooks/use-my-orgs", () => ({ useMyOrgs: useMyOrgsMock }));

vi.mock("@/hooks/use-org-collections", () => ({ useOrgCollections: useOrgCollectionsMock }));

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
    replaceMock.mockClear();
    resetDraftMock.mockClear();
    useMyOrgsMock.mockReturnValue({ data: [{ org_id: "33333333-3333-4333-8333-333333333333", org_name: "Downtown Bar", role: "manager" }] });
    useOrgCollectionsMock.mockReturnValue({ menus: [] });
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
    expect(replaceMock).not.toHaveBeenCalled();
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

  it("disables the Org chip when the user has no supervisor+ org", () => {
    useMyOrgsMock.mockReturnValue({ data: [{ org_id: "33333333-3333-4333-8333-333333333333", org_name: "Downtown Bar", role: "bartender" }] });
    render(<CocktailForm mode="create" />);

    expect(screen.getByRole("button", { name: "Org" })).toBeDisabled();
  });

  it("picking Org defaults to the first eligible org and shows the menu picker defaulted to Unsorted", async () => {
    useOrgCollectionsMock.mockReturnValue({
      menus: [{ id: "22222222-2222-4222-8222-222222222222", org_id: "33333333-3333-4333-8333-333333333333", name: "Classics", description: null, cocktail_count: 0, created_at: "2026-01-01T00:00:00Z" }],
    });
    const user = userEvent.setup();
    render(<CocktailForm mode="create" />);

    await user.click(screen.getByRole("button", { name: "Org" }));

    expect(screen.getByLabelText("Org")).toHaveTextContent("Downtown Bar");
    expect(screen.getByLabelText("Menu")).toHaveTextContent("Unsorted");
  });

  it("submits the chosen org and menu as org_id and collection_id", async () => {
    useOrgCollectionsMock.mockReturnValue({
      menus: [{ id: "22222222-2222-4222-8222-222222222222", org_id: "33333333-3333-4333-8333-333333333333", name: "Classics", description: null, cocktail_count: 0, created_at: "2026-01-01T00:00:00Z" }],
    });
    const user = userEvent.setup();
    render(<CocktailForm mode="create" />);

    await user.type(screen.getByLabelText("Name"), "Old Fashioned");
    await user.click(screen.getByRole("button", { name: "Org" }));
    await user.click(screen.getByLabelText("Menu"));
    await user.click(screen.getByRole("option", { name: "Classics" }));

    await user.click(screen.getByRole("tab", { name: "Ingredients" }));
    await user.click(screen.getByRole("button", { name: "Add ingredient line" }));
    await user.type(screen.getByLabelText("Search ingredient for line 1"), "Bourbon");
    await user.click(await screen.findByText("Bourbon"));
    await user.type(screen.getByLabelText("Qty"), "60");

    await user.click(screen.getByRole("button", { name: "Save cocktail" }));

    await waitFor(() => expect(createMutateAsyncMock).toHaveBeenCalledTimes(1));
    expect(createMutateAsyncMock).toHaveBeenCalledWith(
      expect.objectContaining({ org_id: "33333333-3333-4333-8333-333333333333", collection_id: "22222222-2222-4222-8222-222222222222" }),
    );
  });
});

describe("CocktailForm edit mode", () => {
  beforeEach(() => {
    createMutateAsyncMock.mockClear();
    updateMutateAsyncMock.mockClear();
    pushMock.mockClear();
    replaceMock.mockClear();
    resetDraftMock.mockClear();
    useMyOrgsMock.mockReturnValue({ data: [{ org_id: "33333333-3333-4333-8333-333333333333", org_name: "Downtown Bar", role: "manager" }] });
    useOrgCollectionsMock.mockReturnValue({ menus: [] });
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
    // replace, not push -- Back from the resulting detail page should skip
    // the now-stale edit form, not land on it.
    expect(replaceMock).toHaveBeenCalledWith("/cocktails/existing-cocktail-id");
    expect(pushMock).not.toHaveBeenCalled();
    expect(resetDraftMock).not.toHaveBeenCalled();
    expect(createMutateAsyncMock).not.toHaveBeenCalled();
  });

  it("shows a read-only context line instead of an editable owner selector", () => {
    render(
      <CocktailForm
        mode="edit"
        cocktailId="existing-cocktail-id"
        initialValues={editValues({ ownerContext: { kind: "org", orgId: "33333333-3333-4333-8333-333333333333" } })}
      />,
    );

    expect(screen.getByText("Editing an org spec for Downtown Bar")).toBeVisible();
    expect(screen.queryByText("Create for")).not.toBeInTheDocument();
  });

  it("shows 'Editing a personal spec' for a personal cocktail, with no menu picker", () => {
    render(<CocktailForm mode="edit" cocktailId="existing-cocktail-id" initialValues={editValues()} />);
    expect(screen.getByText("Editing a personal spec")).toBeVisible();
    expect(screen.queryByLabelText("Menu")).not.toBeInTheDocument();
  });

  it("shows the menu picker pre-filled with the cocktail's current menu for an org spec", () => {
    useOrgCollectionsMock.mockReturnValue({
      menus: [{ id: "22222222-2222-4222-8222-222222222222", org_id: "33333333-3333-4333-8333-333333333333", name: "Classics", description: null, cocktail_count: 0, created_at: "2026-01-01T00:00:00Z" }],
    });
    render(
      <CocktailForm
        mode="edit"
        cocktailId="existing-cocktail-id"
        initialValues={editValues({ ownerContext: { kind: "org", orgId: "33333333-3333-4333-8333-333333333333" }, collectionId: "22222222-2222-4222-8222-222222222222" })}
      />,
    );

    expect(screen.getByLabelText("Menu")).toHaveTextContent("Classics");
  });

  it("sends the newly picked menu as collection_id on save", async () => {
    useOrgCollectionsMock.mockReturnValue({
      menus: [{ id: "22222222-2222-4222-8222-222222222222", org_id: "33333333-3333-4333-8333-333333333333", name: "Classics", description: null, cocktail_count: 0, created_at: "2026-01-01T00:00:00Z" }],
    });
    const user = userEvent.setup();
    render(
      <CocktailForm
        mode="edit"
        cocktailId="existing-cocktail-id"
        initialValues={editValues({ ownerContext: { kind: "org", orgId: "33333333-3333-4333-8333-333333333333" } })}
      />,
    );

    await user.click(screen.getByLabelText("Menu"));
    await user.click(screen.getByRole("option", { name: "Classics" }));
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(updateMutateAsyncMock).toHaveBeenCalledTimes(1));
    expect(updateMutateAsyncMock).toHaveBeenCalledWith(
      expect.objectContaining({ body: expect.objectContaining({ collection_id: "22222222-2222-4222-8222-222222222222" }) }),
    );
  });

  it("still shows each line's saved ingredient name after switching to the Ingredients tab", async () => {
    // Regression test for the exact user-reported bug: the ingredient
    // search box used to always mount blank, which only became visible
    // once someone actually switched off the default Details tab.
    const user = userEvent.setup();
    render(<CocktailForm mode="edit" cocktailId="existing-cocktail-id" initialValues={editValues()} />);

    // The tab's accessible name includes the line count once there's at
    // least one line ("Ingredients (1)"), hence the substring match.
    await user.click(screen.getByRole("tab", { name: /Ingredients/ }));

    expect(screen.getByLabelText("Search ingredient for line 1")).toHaveValue("Bourbon");
  });
});
