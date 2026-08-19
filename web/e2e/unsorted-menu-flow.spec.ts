import { expect, test } from "@playwright/test";

import { createOrgForCurrentUser, registerFreshUser } from "./helpers";

test.describe("unsorted menu flow", () => {
  test("a cocktail created without a menu shows under Unsorted, then moves once reassigned", async ({ page }) => {
    await registerFreshUser(page, { emailPrefix: "unsorted-flow", username: "unsortedflow" });
    const orgId = await createOrgForCurrentUser(page, `Unsorted Flow Bar ${Date.now()}`);

    // Create an org cocktail without ever touching the Menu picker -- it
    // defaults to "Unsorted", matching what a user gets by just not
    // thinking about menus at creation time.
    await page.goto("/cocktails/new");
    await page.getByLabel("Name").fill("Unsorted Daiquiri");
    await expect(page.getByRole("button", { name: "Org" })).toBeEnabled({ timeout: 10_000 });
    await page.getByRole("button", { name: "Org" }).click();
    await expect(page.getByLabel("Menu")).toContainText("Unsorted");

    await page.getByRole("tab", { name: "Ingredients" }).click();
    await page.getByRole("button", { name: "Add ingredient line" }).click();
    await page.getByLabel("Search ingredient for line 1").fill("Rum");
    await page.getByText("Rum", { exact: true }).waitFor();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await page.getByLabel("Qty").fill("60");
    await page.getByLabel("Unit").fill("ml");
    await page.getByRole("button", { name: "Save cocktail" }).click();
    await page.waitForURL("/");

    // The org's Menus tab surfaces an "Unsorted" entry for it.
    await page.goto(`/orgs/${orgId}?tab=menus`);
    await expect(page.locator("[data-slot='card']", { hasText: "Unsorted" })).toBeVisible();
    await expect(page.locator("[data-slot='card']", { hasText: "Unsorted" })).toContainText("1 cocktail");

    await page.locator("[data-slot='card']", { hasText: "Unsorted" }).click();
    await page.waitForURL(new RegExp(`/orgs/${orgId}/menus/unassigned$`));
    await expect(page.getByRole("heading", { name: "Unsorted" })).toBeVisible();
    await expect(page.locator("[data-slot='card']", { hasText: "Unsorted Daiquiri" })).toBeVisible();
    // No rename/delete for the virtual entry, even for this org's manager.
    await expect(page.getByRole("button", { name: "Rename" })).not.toBeVisible();
    await expect(page.getByRole("button", { name: "Delete" })).not.toBeVisible();

    // Create a real menu to reassign the cocktail into.
    await page.goto(`/orgs/${orgId}?tab=menus`);
    await page.getByRole("button", { name: "Create menu", exact: true }).click();
    const menuName = `Tropical ${Date.now()}`;
    await page.getByLabel("Name").fill(menuName);
    await page.getByRole("button", { name: "Create menu", exact: true }).last().click();
    await expect(page.locator("[data-slot='card']", { hasText: menuName })).toBeVisible();

    // Edit the cocktail, reassigning it from Unsorted to the new menu --
    // opened from its Unsorted menu page, matching the exact reported bug
    // repro (menu page -> cocktail -> edit -> save -> Back should return to
    // the menu, not the now-stale edit form).
    await page.goto(`/orgs/${orgId}/menus/unassigned`);
    await page.locator("[data-slot='card']", { hasText: "Unsorted Daiquiri" }).click();
    await page.waitForURL(/\/cocktails\/[^/]+$/);
    await page.getByRole("link", { name: "Edit" }).click();
    await expect(page.getByLabel("Menu")).toContainText("Unsorted");
    await page.getByLabel("Menu").click();
    await page.getByRole("option", { name: menuName }).click();
    await page.getByRole("button", { name: "Save changes" }).click();
    await page.waitForURL(/\/cocktails\/[^/]+$/);

    // Regression check for the edit-save router.replace fix: a single Back
    // press from here must land on the menu page, not the edit form.
    await page.goBack();
    await expect(page).toHaveURL(new RegExp(`/orgs/${orgId}/menus/unassigned$`));
    await expect(page.getByRole("heading", { name: "Unsorted" })).toBeVisible();

    // Unsorted disappears from the Menus tab (count hit zero) and the
    // cocktail now shows up under the real menu instead.
    await page.goto(`/orgs/${orgId}?tab=menus`);
    await expect(page.locator("[data-slot='card']", { hasText: "Unsorted" })).not.toBeVisible();
    await expect(page.locator("[data-slot='card']", { hasText: menuName })).toContainText("1 cocktail");

    await page.locator("[data-slot='card']", { hasText: menuName }).click();
    await page.waitForURL(/\/orgs\/[^/]+\/menus\/[^/]+$/);
    await expect(page.getByRole("heading", { name: menuName })).toBeVisible();
    await expect(page.locator("[data-slot='card']", { hasText: "Unsorted Daiquiri" })).toBeVisible();
  });
});
