import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import MenuDetailPage from "./page";

const {
  useCollectionMock,
  useCollectionCocktailsMock,
  useDeleteMenuMock,
  useCurrentRole,
  pushMock,
  deleteMutateMock,
  editMenuDialogMock,
  cocktailSearchResultsMock,
} = vi.hoisted(() => ({
  useCollectionMock: vi.fn(),
  useCollectionCocktailsMock: vi.fn(),
  useDeleteMenuMock: vi.fn(),
  useCurrentRole: vi.fn(),
  pushMock: vi.fn(),
  deleteMutateMock: vi.fn(),
  editMenuDialogMock: vi.fn<(props: unknown) => ReactElement>(() => <div>EditMenuDialog</div>),
  cocktailSearchResultsMock: vi.fn<(props: unknown) => ReactElement>(() => <div>CocktailSearchResults</div>),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({ orgId: "org-1", menuId: "menu-1" }),
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("@/hooks/use-collection", () => ({ useCollection: useCollectionMock }));
vi.mock("@/hooks/use-collection-cocktails", () => ({ useCollectionCocktails: useCollectionCocktailsMock }));
vi.mock("@/hooks/use-delete-menu", () => ({ useDeleteMenu: useDeleteMenuMock }));
vi.mock("@/hooks/use-current-role", () => ({ useCurrentRole }));

vi.mock("@/components/orgs/edit-menu-dialog", () => ({
  EditMenuDialog: (props: unknown) => editMenuDialogMock(props),
}));
vi.mock("@/components/cocktails/cocktail-search-results", () => ({
  CocktailSearchResults: (props: unknown) => cocktailSearchResultsMock(props),
}));

const COLLECTION = {
  id: "menu-1",
  org_id: "org-1",
  name: "Classics",
  description: "House favorites",
  created_at: "2026-01-01T00:00:00Z",
};

describe("MenuDetailPage", () => {
  let originalOnLine: boolean;

  beforeEach(() => {
    originalOnLine = navigator.onLine;
    pushMock.mockReset();
    deleteMutateMock.mockReset();
    editMenuDialogMock.mockClear();
    cocktailSearchResultsMock.mockClear();
    useDeleteMenuMock.mockReturnValue({
      mutate: deleteMutateMock,
      isPending: false,
      isError: false,
      error: null,
    });
    useCollectionCocktailsMock.mockReturnValue({
      data: { items: [], page: 1 },
      isLoading: false,
    });
    useCurrentRole.mockReturnValue("bartender");
  });

  afterEach(() => {
    Object.defineProperty(navigator, "onLine", { value: originalOnLine, configurable: true });
  });

  it("shows a loading state while the collection is loading", () => {
    useCollectionMock.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    render(<MenuDetailPage />);

    expect(screen.getByRole("status", { name: "Loading menu" })).toBeVisible();
  });

  it("shows an error state when the collection fails to load", () => {
    useCollectionMock.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    render(<MenuDetailPage />);

    expect(screen.getByText(/couldn.?t load this menu/i)).toBeVisible();
  });

  it("renders the menu's name and description", () => {
    useCollectionMock.mockReturnValue({ data: COLLECTION, isLoading: false, isError: false });
    render(<MenuDetailPage />);

    expect(screen.getByRole("heading", { name: "Classics" })).toBeVisible();
    expect(screen.getByText("House favorites")).toBeVisible();
  });

  it("passes this menu's cocktails down to CocktailSearchResults", () => {
    useCollectionMock.mockReturnValue({ data: COLLECTION, isLoading: false, isError: false });
    const items = [{ id: "c1", name: "Old Fashioned" }];
    useCollectionCocktailsMock.mockReturnValue({ data: { items, page: 1 }, isLoading: false });
    render(<MenuDetailPage />);

    expect(cocktailSearchResultsMock).toHaveBeenCalledWith(
      expect.objectContaining({ items, page: 1 }),
    );
  });

  it("hides rename/delete entirely for a bartender", () => {
    useCollectionMock.mockReturnValue({ data: COLLECTION, isLoading: false, isError: false });
    useCurrentRole.mockReturnValue("bartender");
    render(<MenuDetailPage />);

    expect(screen.queryByText("EditMenuDialog")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  it("shows rename/delete for a supervisor", () => {
    useCollectionMock.mockReturnValue({ data: COLLECTION, isLoading: false, isError: false });
    useCurrentRole.mockReturnValue("supervisor");
    render(<MenuDetailPage />);

    expect(screen.getByText("EditMenuDialog")).toBeVisible();
    expect(screen.getByRole("button", { name: "Delete" })).toBeVisible();
  });

  it("deletes the menu and navigates back to the Menus tab on confirm", async () => {
    useCollectionMock.mockReturnValue({ data: COLLECTION, isLoading: false, isError: false });
    useCurrentRole.mockReturnValue("supervisor");
    deleteMutateMock.mockImplementation((_id: string, { onSuccess }: { onSuccess: () => void }) => onSuccess());
    const user = userEvent.setup();
    render(<MenuDetailPage />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Delete menu" }));

    expect(deleteMutateMock).toHaveBeenCalledWith("menu-1", { onSuccess: expect.any(Function) });
    expect(pushMock).toHaveBeenCalledWith("/orgs/org-1?tab=menus");
  });

  it("disables the delete confirmation and shows an inline offline notice when offline", async () => {
    useCollectionMock.mockReturnValue({ data: COLLECTION, isLoading: false, isError: false });
    useCurrentRole.mockReturnValue("supervisor");
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    const user = userEvent.setup();
    render(<MenuDetailPage />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = screen.getByRole("dialog");

    expect(within(dialog).getByRole("button", { name: "Delete menu" })).toBeDisabled();
    expect(screen.getByText(/you're offline/i)).toBeVisible();
    expect(deleteMutateMock).not.toHaveBeenCalled();
  });
});
