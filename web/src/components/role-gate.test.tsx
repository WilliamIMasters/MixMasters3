import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RoleGate } from "./role-gate";

const { useCurrentRole } = vi.hoisted(() => ({ useCurrentRole: vi.fn() }));

vi.mock("@/hooks/use-current-role", () => ({ useCurrentRole }));

describe("RoleGate", () => {
  it("hides supervisor+ content from a bartender", () => {
    useCurrentRole.mockReturnValue("bartender");
    render(
      <RoleGate minRole="supervisor">
        <button>Edit</button>
      </RoleGate>,
    );
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  });

  it("shows supervisor+ content to a supervisor", () => {
    useCurrentRole.mockReturnValue("supervisor");
    render(
      <RoleGate minRole="supervisor">
        <button>Edit</button>
      </RoleGate>,
    );
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
  });

  it("shows supervisor+ content to a manager", () => {
    useCurrentRole.mockReturnValue("manager");
    render(
      <RoleGate minRole="supervisor">
        <button>Edit</button>
      </RoleGate>,
    );
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
  });

  it("hides manager-only content from a supervisor", () => {
    useCurrentRole.mockReturnValue("supervisor");
    render(
      <RoleGate minRole="manager">
        <button>Delete Org</button>
      </RoleGate>,
    );
    expect(screen.queryByRole("button", { name: "Delete Org" })).not.toBeInTheDocument();
  });

  it("hides content when there is no current org/role", () => {
    useCurrentRole.mockReturnValue(null);
    render(
      <RoleGate minRole="bartender">
        <button>View</button>
      </RoleGate>,
    );
    expect(screen.queryByRole("button", { name: "View" })).not.toBeInTheDocument();
  });
});
