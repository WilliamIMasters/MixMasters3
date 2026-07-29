import { expect, test, type Page } from "@playwright/test";

/**
 * Setup only -- not part of either timed scenario below. The #1 UX
 * requirement (docs/architecture.md "Cocktail Creation -- Speed
 * Requirements") is about the create-cocktail screen itself, not
 * registration.
 */
async function registerFreshUser(page: Page) {
  const email = `speed-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;
  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Username").fill("speedtester");
  await page.getByLabel("Password").fill("password12345");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("/");
}

test.describe("create-cocktail speed", () => {
  test("a full spec is creatable via keyboard only in under 60 seconds", async ({ page }) => {
    await registerFreshUser(page);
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
    await page.getByRole("button", { name: "Rocks" }).focus();
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "Cubed" }).focus();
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
    await registerFreshUser(page);
    await page.goto("/cocktails/new");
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
