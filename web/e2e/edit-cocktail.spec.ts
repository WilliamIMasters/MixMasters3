import { expect, test } from "@playwright/test";

import { createOrgWithInvite, joinOrgForCurrentUser, registerFreshUser } from "./helpers";

test.describe("edit cocktail", () => {
  test("owner/supervisor can edit via the UI; a bartender in the same org can view but not edit", async ({
    page,
    browser,
  }) => {
    // The org creator is that org's manager by default.
    await registerFreshUser(page, { emailPrefix: "edit-manager", username: "editmanager" });
    const { inviteCode } = await createOrgWithInvite(page, `Edit Test Bar ${Date.now()}`);

    await page.goto("/cocktails/new");
    await page.getByLabel("Name").fill("Margarita");

    // Wait for the user's orgs to load before "Org" becomes selectable in
    // the "Create for" chip group -- the form defaults to the user's first
    // supervisor+ org once picked, so no further org/menu selection is
    // needed here (this cocktail lands in "Unsorted").
    await expect(page.getByRole("button", { name: "Org" })).toBeEnabled({ timeout: 10_000 });
    await page.getByRole("button", { name: "Org" }).click();

    // "Add ingredient line" lives on the Ingredients tab, not the default
    // Details tab.
    await page.getByRole("tab", { name: "Ingredients" }).click();
    await page.getByRole("button", { name: "Add ingredient line" }).click();
    await page.getByLabel("Search ingredient for line 1").fill("Tequila");
    await page.getByText("Tequila", { exact: true }).waitFor();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await page.getByLabel("Qty").fill("50");
    await page.getByLabel("Unit").fill("ml");

    await page.getByRole("button", { name: "Save cocktail" }).click();
    await page.waitForURL("/");

    await page.goto(`/cocktails?scope=org&name=${encodeURIComponent("Margarita")}`);
    await page.locator("[data-slot='card']", { hasText: "Margarita" }).click();
    await page.waitForURL(/\/cocktails\/[^/]+$/);
    const cocktailUrl = page.url();
    const cocktailId = cocktailUrl.split("/cocktails/")[1];

    // Manager sees Edit, uses it, and the change round-trips.
    await expect(page.getByRole("link", { name: "Edit" })).toBeVisible();
    await page.getByRole("link", { name: "Edit" }).click();
    await page.waitForURL(`/cocktails/${cocktailId}/edit`);
    await expect(page.getByText("Editing an org spec")).toBeVisible();

    // Regression check: the Ingredients tab used to always mount blank,
    // clearing the previously-saved ingredient's name from the search box.
    await page.getByRole("tab", { name: /Ingredients/ }).click();
    await expect(page.getByLabel("Search ingredient for line 1")).toHaveValue("Tequila");
    await page.getByRole("tab", { name: "Details" }).click();

    await page.getByLabel("Name").fill("Margarita (updated)");
    await page.getByRole("button", { name: "Save changes" }).click();
    await page.waitForURL(`/cocktails/${cocktailId}`);
    await expect(page.getByRole("heading", { name: "Margarita (updated)" })).toBeVisible();

    // A bartender in the same org: a fresh browser context, separate session.
    const bartenderContext = await browser.newContext();
    const bartenderPage = await bartenderContext.newPage();
    await registerFreshUser(bartenderPage, { emailPrefix: "edit-bartender", username: "editbartender" });
    await joinOrgForCurrentUser(bartenderPage, inviteCode);

    await bartenderPage.goto(`/cocktails/${cocktailId}`);
    await expect(bartenderPage.getByRole("heading", { name: "Margarita (updated)" })).toBeVisible();
    await expect(bartenderPage.getByRole("link", { name: "Edit" })).not.toBeVisible();

    // Direct navigation to the edit URL is also blocked, not just the button.
    await bartenderPage.goto(`/cocktails/${cocktailId}/edit`);
    await expect(bartenderPage.getByText("You don't have permission to edit this cocktail.")).toBeVisible();
    await expect(bartenderPage.getByLabel("Name")).not.toBeVisible();

    await bartenderContext.close();
  });
});
