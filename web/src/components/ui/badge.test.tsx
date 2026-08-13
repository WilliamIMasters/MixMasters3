import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Badge } from "./badge";

describe("Badge", () => {
  it("renders the default variant with neutral muted styling", () => {
    render(<Badge>Classic</Badge>);
    const badge = screen.getByText("Classic");
    expect(badge).toHaveClass("bg-muted", "text-muted-foreground");
  });

  it("renders the bartender variant as the lowest-emphasis outline treatment", () => {
    render(<Badge variant="bartender">bartender</Badge>);
    const badge = screen.getByText("bartender");
    expect(badge).toHaveClass("border-border", "bg-transparent", "text-muted-foreground");
    expect(badge.className).not.toContain("bg-primary");
  });

  it("renders the supervisor variant with a filled muted background and full-tone text", () => {
    render(<Badge variant="supervisor">supervisor</Badge>);
    const badge = screen.getByText("supervisor");
    expect(badge).toHaveClass("border-border", "bg-muted", "text-foreground");
  });

  it("renders the manager variant as the heaviest neutral treatment", () => {
    render(<Badge variant="manager">manager</Badge>);
    const badge = screen.getByText("manager");
    expect(badge).toHaveClass("bg-secondary", "text-secondary-foreground", "font-semibold");
    expect(badge.className).toContain("border-foreground/20");
  });

  it("renders the owner variant as the only role-adjacent badge using the accent color", () => {
    render(<Badge variant="owner">Owner</Badge>);
    const badge = screen.getByText("Owner");
    expect(badge.className).toContain("border-primary/50");
    expect(badge.className).toContain("bg-primary/10");
    expect(badge).toHaveClass("text-primary");
  });

  it("does not use hue-differentiated (green/blue/red) role colors across variants", () => {
    const variants = ["bartender", "supervisor", "manager", "owner"] as const;
    for (const variant of variants) {
      render(<Badge variant={variant}>{variant}</Badge>);
      const badge = screen.getByText(variant);
      expect(badge.className).not.toMatch(/\b(bg|text|border)-(red|green|blue|yellow|purple)-/);
    }
  });

  it("merges a caller-provided className with the variant classes", () => {
    render(
      <Badge variant="manager" className="custom-class">
        manager
      </Badge>
    );
    expect(screen.getByText("manager")).toHaveClass("custom-class");
  });
});
