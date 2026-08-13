import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EditMenuDialog } from "./edit-menu-dialog";

const { useCurrentRole, useUpdateMenuMock, mutateMock, resetMock } = vi.hoisted(() => ({
  useCurrentRole: vi.fn(),
  useUpdateMenuMock: vi.fn(),
  mutateMock: vi.fn(),
  resetMock: vi.fn(),
}));

vi.mock("@/hooks/use-current-role", () => ({ useCurrentRole }));
vi.mock("@/hooks/use-update-menu", () => ({ useUpdateMenu: useUpdateMenuMock }));

const COLLECTION = {
  id: "menu-1",
  org_id: "org-1",
  name: "Classics",
  description: "House favorites",
  created_at: "2026-01-01T00:00:00Z",
};

describe("EditMenuDialog", () => {
  let originalOnLine: boolean;

  beforeEach(() => {
    originalOnLine = navigator.onLine;
    mutateMock.mockReset();
    resetMock.mockReset();
    useUpdateMenuMock.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
      isError: false,
      error: null,
      reset: resetMock,
    });
  });

  afterEach(() => {
    Object.defineProperty(navigator, "onLine", { value: originalOnLine, configurable: true });
  });

  it("is entirely absent for a bartender", () => {
    useCurrentRole.mockReturnValue("bartender");
    render(<EditMenuDialog orgId="org-1" collection={COLLECTION} />);

    expect(screen.queryByRole("button", { name: "Rename" })).not.toBeInTheDocument();
  });

  it("renders for a supervisor", () => {
    useCurrentRole.mockReturnValue("supervisor");
    render(<EditMenuDialog orgId="org-1" collection={COLLECTION} />);

    expect(screen.getByRole("button", { name: "Rename" })).toBeVisible();
  });

  it("opens pre-filled with the collection's current name and description", async () => {
    useCurrentRole.mockReturnValue("supervisor");
    const user = userEvent.setup();
    render(<EditMenuDialog orgId="org-1" collection={COLLECTION} />);

    await user.click(screen.getByRole("button", { name: "Rename" }));

    expect(screen.getByLabelText("Name")).toHaveValue("Classics");
    expect(screen.getByLabelText("Description (optional)")).toHaveValue("House favorites");
  });

  it("submits the edited name and description, closing on success", async () => {
    useCurrentRole.mockReturnValue("supervisor");
    mutateMock.mockImplementation((_body: unknown, { onSuccess }: { onSuccess: () => void }) => onSuccess());
    const user = userEvent.setup();
    render(<EditMenuDialog orgId="org-1" collection={COLLECTION} />);

    await user.click(screen.getByRole("button", { name: "Rename" }));
    const dialog = screen.getByRole("dialog");
    const nameInput = within(dialog).getByLabelText("Name");
    await user.clear(nameInput);
    await user.type(nameInput, "Renamed Menu");
    await user.click(within(dialog).getByRole("button", { name: "Save changes" }));

    expect(mutateMock).toHaveBeenCalledWith(
      { name: "Renamed Menu", description: "House favorites" },
      { onSuccess: expect.any(Function) },
    );
    expect(screen.queryByLabelText("Name")).not.toBeInTheDocument();
  });

  it("disables submit when the name is cleared", async () => {
    useCurrentRole.mockReturnValue("supervisor");
    const user = userEvent.setup();
    render(<EditMenuDialog orgId="org-1" collection={COLLECTION} />);

    await user.click(screen.getByRole("button", { name: "Rename" }));
    const dialog = screen.getByRole("dialog");
    await user.clear(within(dialog).getByLabelText("Name"));

    expect(within(dialog).getByRole("button", { name: "Save changes" })).toBeDisabled();
  });

  it("shows an inline error on failure without closing", async () => {
    useCurrentRole.mockReturnValue("supervisor");
    useUpdateMenuMock.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
      isError: true,
      error: new Error("name already taken"),
      reset: resetMock,
    });
    const user = userEvent.setup();
    render(<EditMenuDialog orgId="org-1" collection={COLLECTION} />);

    await user.click(screen.getByRole("button", { name: "Rename" }));

    expect(screen.getByText("name already taken")).toBeVisible();
  });

  it("disables submit and shows an inline offline notice when offline", async () => {
    useCurrentRole.mockReturnValue("supervisor");
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    const user = userEvent.setup();
    render(<EditMenuDialog orgId="org-1" collection={COLLECTION} />);

    await user.click(screen.getByRole("button", { name: "Rename" }));
    const dialog = screen.getByRole("dialog");

    expect(within(dialog).getByRole("button", { name: "Save changes" })).toBeDisabled();
    expect(screen.getByText(/you're offline/i)).toBeVisible();
    expect(mutateMock).not.toHaveBeenCalled();
  });
});
