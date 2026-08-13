import { expect, test } from "@playwright/test";

import { registerFreshUser } from "./helpers";

test.describe("create-cocktail speed", () => {
  test("a full spec is creatable via keyboard only in under 60 seconds", async ({ page }) => {
    // The #1 UX requirement (docs/architecture.md "Cocktail Creation --
    // Speed Requirements") is about the create-cocktail screen itself, not
    // registration -- registerFreshUser is setup, not part of the timed run.
    await registerFreshUser(page, { emailPrefix: "speed", username: "speedtester" });
    await page.goto("/cocktails/new");

    // No .click() from here on -- every interaction is a keyboard action on
    // a manually-focused element (.focus() moves focus without a pointer
    // event; Enter/Space/typing does the rest), matching "no required
    // pointer interaction" from docs/architecture.md.
    const start = Date.now();

    await page.getByLabel("Name").focus();
    await page.keyboard.type("Old Fashioned");

    await page.getByRole("button", { name: "Stirred" }).focus();
    await page.keyboard.press("Enter");
    // Glassware is a free-text combobox now (GlasswareCombobox), not a chip
    // group -- typed text is the live value as-is, no suggestion selection
    // required.
    await page.getByLabel("Glassware").focus();
    await page.keyboard.type("Rocks");
    // Closes the suggestion popup without clearing the typed value (already
    // live-synced via onInputValueChange) -- otherwise it stays open/active
    // and the next focus() below hangs.
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Cubed" }).focus();
    await page.keyboard.press("Enter");

    // "Add ingredient line" lives on the Ingredients tab, not the default
    // Details tab -- switch via keyboard, matching this test's "no .click()"
    // theme.
    await page.getByRole("tab", { name: "Ingredients" }).focus();
    await page.keyboard.press("Enter");

    await page.getByRole("button", { name: "Add ingredient line" }).focus();
    await page.keyboard.press("Enter");

    await page.getByLabel("Search ingredient for line 1").focus();
    await page.keyboard.type("Bourbon");
    await page.getByText("Bourbon", { exact: true }).waitFor();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");

    await page.getByLabel("Qty").focus();
    await page.keyboard.type("60");
    await page.getByLabel("Unit").focus();
    await page.keyboard.type("ml");

    const [response] = await Promise.all([
      page.waitForResponse(
        (res) => res.url().endsWith("/cocktails") && res.request().method() === "POST",
      ),
      (async () => {
        await page.getByRole("button", { name: "Save cocktail" }).focus();
        await page.keyboard.press("Enter");
      })(),
    ]);

    const elapsed = Date.now() - start;

    expect(response.status()).toBe(201);
    expect(elapsed).toBeLessThan(60_000);
  });

  test("ingredient autocomplete renders a suggestion in under 200ms", async ({ page }) => {
    await registerFreshUser(page, { emailPrefix: "speed", username: "speedtester" });
    await page.goto("/cocktails/new");
    // "Add ingredient line" lives on the Ingredients tab, not the default
    // Details tab.
    await page.getByRole("tab", { name: "Ingredients" }).click();
    await page.getByRole("button", { name: "Add ingredient line" }).click();

    // Wait for the catalog's one-time initial load so the timed keystroke
    // below measures per-keystroke render, not the first fetch.
    await page.locator('[data-ingredient-catalog-ready="true"]').waitFor({ timeout: 15_000 });

    const input = page.getByLabel("Search ingredient for line 1");
    await input.focus();
    await page.keyboard.type("Bourbo");

    const start = Date.now();
    await page.keyboard.press("n");
    await page.getByText("Bourbon", { exact: true }).waitFor();
    const elapsed = Date.now() - start;

    expect(elapsed).toBeLessThan(200);
  });
});
