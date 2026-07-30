import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SegmentedControl } from "./segmented-control";

const OPTIONS = [
  { value: "mine" as const, label: "Mine" },
  { value: "org" as const, label: "Org" },
  { value: "all" as const, label: "All" },
];

describe("SegmentedControl", () => {
  it("selects an option via Enter after arrowing to it with the keyboard", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SegmentedControl aria-label="Scope" options={OPTIONS} value="mine" onChange={onChange} />);

    await user.tab();
    expect(screen.getByRole("button", { name: "Mine" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Org" })).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("org");
  });

  it("marks exactly the active option as pressed", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <SegmentedControl aria-label="Scope" options={OPTIONS} value="mine" onChange={onChange} />,
    );
    expect(screen.getByRole("button", { name: "Mine" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Org" })).toHaveAttribute("aria-pressed", "false");

    rerender(<SegmentedControl aria-label="Scope" options={OPTIONS} value="all" onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Mine" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
  });

  it("never fires onChange with an empty selection when the active option is clicked again", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SegmentedControl aria-label="Scope" options={OPTIONS} value="mine" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "Mine" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("disables an option and does not fire onChange when clicked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const disabledOptions = [
      ...OPTIONS,
      { value: "other" as const, label: "Other", disabled: true, disabledReason: "Not available" },
    ];
    render(<SegmentedControl aria-label="Scope" options={disabledOptions} value="mine" onChange={onChange} />);

    const other = screen.getByRole("button", { name: "Other" });
    expect(other).toBeDisabled();
    await user.click(other);
    expect(onChange).not.toHaveBeenCalled();
  });
});
