import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CreateOrgDialog } from "./create-org-dialog";

const { useCreateOrgMock, mutateMock, resetMock } = vi.hoisted(() => ({
  useCreateOrgMock: vi.fn(),
  mutateMock: vi.fn(),
  resetMock: vi.fn(),
}));

vi.mock("@/hooks/use-create-org", () => ({
  useCreateOrg: useCreateOrgMock,
}));

describe("CreateOrgDialog", () => {
  let originalOnLine: boolean;

  beforeEach(() => {
    originalOnLine = navigator.onLine;
    mutateMock.mockReset();
    resetMock.mockReset();
    useCreateOrgMock.mockReturnValue({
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

  it("renders a trigger button with the given label", () => {
    render(<CreateOrgDialog triggerLabel="Create your first org" />);

    expect(screen.getByRole("button", { name: "Create your first org" })).toBeVisible();
  });

  it("defaults the trigger label to 'Create org'", () => {
    render(<CreateOrgDialog />);

    expect(screen.getByRole("button", { name: "Create org" })).toBeVisible();
  });

  it("opens a name + description form on click", async () => {
    const user = userEvent.setup();
    render(<CreateOrgDialog />);

    await user.click(screen.getByRole("button", { name: "Create org" }));

    expect(screen.getByLabelText("Name")).toBeVisible();
    expect(screen.getByLabelText("Description (optional)")).toBeVisible();
  });

  it("submits the trimmed name and description, closing on success", async () => {
    mutateMock.mockImplementation((_body: unknown, { onSuccess }: { onSuccess: () => void }) => onSuccess());
    const user = userEvent.setup();
    render(<CreateOrgDialog />);

    await user.click(screen.getByRole("button", { name: "Create org" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Name"), "  Downtown Bar  ");
    await user.type(within(dialog).getByLabelText("Description (optional)"), "A cozy spot");
    await user.click(within(dialog).getByRole("button", { name: "Create org" }));

    expect(mutateMock).toHaveBeenCalledWith(
      { name: "Downtown Bar", description: "A cozy spot" },
      { onSuccess: expect.any(Function) }
    );
    expect(screen.queryByLabelText("Name")).not.toBeInTheDocument();
  });

  it("sends null description when left blank", async () => {
    mutateMock.mockImplementation((_body: unknown, { onSuccess }: { onSuccess: () => void }) => onSuccess());
    const user = userEvent.setup();
    render(<CreateOrgDialog />);

    await user.click(screen.getByRole("button", { name: "Create org" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Name"), "Downtown Bar");
    await user.click(within(dialog).getByRole("button", { name: "Create org" }));

    expect(mutateMock).toHaveBeenCalledWith(
      { name: "Downtown Bar", description: null },
      { onSuccess: expect.any(Function) }
    );
  });

  it("disables submit until a name is entered", async () => {
    const user = userEvent.setup();
    render(<CreateOrgDialog />);

    await user.click(screen.getByRole("button", { name: "Create org" }));
    const dialog = screen.getByRole("dialog");

    expect(within(dialog).getByRole("button", { name: "Create org" })).toBeDisabled();
  });

  it("shows an inline error on failure without closing", async () => {
    useCreateOrgMock.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
      isError: true,
      error: new Error("name already taken"),
      reset: resetMock,
    });
    const user = userEvent.setup();
    render(<CreateOrgDialog />);

    await user.click(screen.getByRole("button", { name: "Create org" }));

    expect(screen.getByText("name already taken")).toBeVisible();
  });

  it("disables submit and shows an inline offline notice when offline", async () => {
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    const user = userEvent.setup();
    render(<CreateOrgDialog />);

    await user.click(screen.getByRole("button", { name: "Create org" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Name"), "Downtown Bar");

    expect(within(dialog).getByRole("button", { name: "Create org" })).toBeDisabled();
    expect(screen.getByText(/you're offline/i)).toBeVisible();
    expect(mutateMock).not.toHaveBeenCalled();
  });
});
