import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { GlasswareCombobox } from "./glassware-combobox";

function Harness() {
  const [value, setValue] = useState("");
  return <GlasswareCombobox aria-label="Glassware" value={value} onChange={setValue} />;
}

describe("GlasswareCombobox", () => {
  it("commits typed free text live, without needing to select a suggestion", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.type(screen.getByLabelText("Glassware"), "Brandy Snifter");
    expect(screen.getByLabelText("Glassware")).toHaveValue("Brandy Snifter");
  });

  it("filters suggestions by substring as the user types", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.type(screen.getByLabelText("Glassware"), "cou");
    expect(await screen.findByText("Coupe")).toBeVisible();
    expect(screen.queryByText("Highball")).not.toBeInTheDocument();
  });

  it("fills the input with the exact suggestion text when one is clicked", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.type(screen.getByLabelText("Glassware"), "rock");
    await user.click(await screen.findByText("Rocks"));

    expect(screen.getByLabelText("Glassware")).toHaveValue("Rocks");
  });
});
