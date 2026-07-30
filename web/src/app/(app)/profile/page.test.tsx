import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import ProfilePage from "./page";

const { logoutMock, replaceMock } = vi.hoisted(() => ({
  logoutMock: vi.fn().mockResolvedValue(undefined),
  replaceMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

vi.mock("@/hooks/use-auth", () => ({
  useAuth: () => ({
    user: { id: "user-1", email: "bartender@example.com", username: "bartender", avatar_url: null },
    logout: logoutMock,
  }),
}));

describe("ProfilePage", () => {
  it("shows the signed-in user's key details", () => {
    render(<ProfilePage />);

    expect(screen.getByText("bartender")).toBeVisible();
    expect(screen.getByText("bartender@example.com")).toBeVisible();
  });

  it("logs out and redirects to /login when Log out is pressed", async () => {
    const user = userEvent.setup();
    render(<ProfilePage />);

    await user.click(screen.getByRole("button", { name: "Log out" }));

    expect(logoutMock).toHaveBeenCalled();
    expect(replaceMock).toHaveBeenCalledWith("/login");
  });
});
