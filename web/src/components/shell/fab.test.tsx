import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Fab } from "./fab";

const { usePathnameMock, resetDraftMock } = vi.hoisted(() => ({
  usePathnameMock: vi.fn(),
  resetDraftMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: usePathnameMock,
}));

vi.mock("@/lib/create-cocktail-draft-store", () => ({
  useCreateCocktailDraftStore: (selector: (s: { resetDraft: () => void }) => unknown) =>
    selector({ resetDraft: resetDraftMock }),
}));

describe("Fab", () => {
  it("links to the create-cocktail screen", () => {
    usePathnameMock.mockReturnValue("/");
    render(<Fab />);

    expect(screen.getByRole("link", { name: "New cocktail" })).toHaveAttribute("href", "/cocktails/new");
  });

  it("is absent on the create screen itself", () => {
    usePathnameMock.mockReturnValue("/cocktails/new");
    render(<Fab />);

    expect(screen.queryByRole("link", { name: "New cocktail" })).not.toBeInTheDocument();
  });

  it("clears any leftover draft when clicked, so a new spec always starts blank", async () => {
    const user = userEvent.setup();
    usePathnameMock.mockReturnValue("/");
    render(<Fab />);

    await user.click(screen.getByRole("link", { name: "New cocktail" }));

    expect(resetDraftMock).toHaveBeenCalledTimes(1);
  });
});
