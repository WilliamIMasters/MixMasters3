import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ChipSelect } from "./chip-select";

const OPTIONS = [
  { value: "shaken" as const, label: "Shaken" },
  { value: "stirred" as const, label: "Stirred" },
  { value: "built" as const, label: "Built" },
];

describe("ChipSelect", () => {
  it("selects a chip via Enter after arrowing to it with the keyboard", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ChipSelect label="Method" options={OPTIONS} value={undefined} onChange={onChange} />);

    await user.tab();
    expect(screen.getByRole("button", { name: "Shaken" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Stirred" })).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("stirred");
  });

  it("selects via Space as well as Enter", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<ChipSelect label="Method" options={OPTIONS} value={undefined} onChange={onChange} />);

    await user.tab();
    await user.keyboard(" ");
    expect(onChange).toHaveBeenCalledWith("shaken");
  });

  it("is single-select: choosing a new chip deselects the previous one", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <ChipSelect label="Method" options={OPTIONS} value="shaken" onChange={onChange} />,
    );
    expect(screen.getByRole("button", { name: "Shaken" })).toHaveAttribute("aria-pressed", "true");

    rerender(<ChipSelect label="Method" options={OPTIONS} value="stirred" onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Shaken" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Stirred" })).toHaveAttribute("aria-pressed", "true");
  });

  it("disables a chip and does not fire onChange when clicked", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const disabledOptions = [
      ...OPTIONS,
      { value: "blended" as const, label: "Blended", disabled: true, disabledReason: "Not available" },
    ];
    render(<ChipSelect label="Method" options={disabledOptions} value={undefined} onChange={onChange} />);

    const blended = screen.getByRole("button", { name: "Blended" });
    expect(blended).toBeDisabled();
    await user.click(blended);
    expect(onChange).not.toHaveBeenCalled();
  });
});
