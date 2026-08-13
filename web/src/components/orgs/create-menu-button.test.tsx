import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CreateMenuButton } from "./create-menu-button";

const { useCurrentRole, useCreateMenuMock, mutateMock, resetMock } = vi.hoisted(() => ({
  useCurrentRole: vi.fn(),
  useCreateMenuMock: vi.fn(),
  mutateMock: vi.fn(),
  resetMock: vi.fn(),
}));

vi.mock("@/hooks/use-current-role", () => ({ useCurrentRole }));
vi.mock("@/hooks/use-create-menu", () => ({ useCreateMenu: useCreateMenuMock }));

describe("CreateMenuButton", () => {
  let originalOnLine: boolean;

  beforeEach(() => {
    originalOnLine = navigator.onLine;
    mutateMock.mockReset();
    resetMock.mockReset();
    useCreateMenuMock.mockReturnValue({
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
    render(<CreateMenuButton orgId="org-1" />);

    expect(screen.queryByRole("button", { name: "Create menu" })).not.toBeInTheDocument();
  });

  it("renders for a supervisor", () => {
    useCurrentRole.mockReturnValue("supervisor");
    render(<CreateMenuButton orgId="org-1" />);

    expect(screen.getByRole("button", { name: "Create menu" })).toBeVisible();
  });

  it("renders for a manager", () => {
    useCurrentRole.mockReturnValue("manager");
    render(<CreateMenuButton orgId="org-1" />);

    expect(screen.getByRole("button", { name: "Create menu" })).toBeVisible();
  });

  it("uses a custom trigger label when given (empty-state reuse)", () => {
    useCurrentRole.mockReturnValue("supervisor");
    render(<CreateMenuButton orgId="org-1" triggerLabel="Create your first menu" />);

    expect(screen.getByRole("button", { name: "Create your first menu" })).toBeVisible();
  });

  it("opens a name + description form on click", async () => {
    useCurrentRole.mockReturnValue("supervisor");
    const user = userEvent.setup();
    render(<CreateMenuButton orgId="org-1" />);

    await user.click(screen.getByRole("button", { name: "Create menu" }));

    expect(screen.getByLabelText("Name")).toBeVisible();
    expect(screen.getByLabelText("Description (optional)")).toBeVisible();
  });

  it("submits the trimmed name and description, closing on success", async () => {
    useCurrentRole.mockReturnValue("supervisor");
    mutateMock.mockImplementation((_body: unknown, { onSuccess }: { onSuccess: () => void }) => onSuccess());
    const user = userEvent.setup();
    render(<CreateMenuButton orgId="org-1" />);

    await user.click(screen.getByRole("button", { name: "Create menu" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Name"), "  Classics  ");
    await user.type(within(dialog).getByLabelText("Description (optional)"), "House favorites");
    await user.click(within(dialog).getByRole("button", { name: "Create menu" }));

    expect(mutateMock).toHaveBeenCalledWith(
      { name: "Classics", description: "House favorites" },
      { onSuccess: expect.any(Function) },
    );
    expect(screen.queryByLabelText("Name")).not.toBeInTheDocument();
  });

  it("sends null description when left blank", async () => {
    useCurrentRole.mockReturnValue("supervisor");
    mutateMock.mockImplementation((_body: unknown, { onSuccess }: { onSuccess: () => void }) => onSuccess());
    const user = userEvent.setup();
    render(<CreateMenuButton orgId="org-1" />);

    await user.click(screen.getByRole("button", { name: "Create menu" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Name"), "Classics");
    await user.click(within(dialog).getByRole("button", { name: "Create menu" }));

    expect(mutateMock).toHaveBeenCalledWith(
      { name: "Classics", description: null },
      { onSuccess: expect.any(Function) },
    );
  });

  it("disables submit until a name is entered", async () => {
    useCurrentRole.mockReturnValue("supervisor");
    const user = userEvent.setup();
    render(<CreateMenuButton orgId="org-1" />);

    await user.click(screen.getByRole("button", { name: "Create menu" }));
    const dialog = screen.getByRole("dialog");

    expect(within(dialog).getByRole("button", { name: "Create menu" })).toBeDisabled();
  });

  it("shows an inline error on failure without closing", async () => {
    useCurrentRole.mockReturnValue("supervisor");
    useCreateMenuMock.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
      isError: true,
      error: new Error("name already taken"),
      reset: resetMock,
    });
    const user = userEvent.setup();
    render(<CreateMenuButton orgId="org-1" />);

    await user.click(screen.getByRole("button", { name: "Create menu" }));

    expect(screen.getByText("name already taken")).toBeVisible();
  });

  it("disables submit and shows an inline offline notice when offline", async () => {
    useCurrentRole.mockReturnValue("supervisor");
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    const user = userEvent.setup();
    render(<CreateMenuButton orgId="org-1" />);

    await user.click(screen.getByRole("button", { name: "Create menu" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Name"), "Classics");

    expect(within(dialog).getByRole("button", { name: "Create menu" })).toBeDisabled();
    expect(screen.getByText(/you're offline/i)).toBeVisible();
    expect(mutateMock).not.toHaveBeenCalled();
  });
});
