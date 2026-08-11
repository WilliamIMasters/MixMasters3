import { expect, test } from "@playwright/test";

import { registerFreshUser } from "./helpers";

test.describe("app navigation", () => {
  test("the bottom nav reaches Home, Library, My Orgs, and My Profile", async ({ page }) => {
    await registerFreshUser(page, { emailPrefix: "nav-bottom", username: "navtester" });

    const nav = page.getByRole("navigation", { name: "Primary" });

    const header = page.locator("header");

    await nav.getByRole("link", { name: "Library" }).click();
    await expect(page).toHaveURL(/\/cocktails$/);
    await expect(header.getByText("Library")).toBeVisible();
    await expect(page.getByLabel("Search cocktails")).toBeVisible();

    await nav.getByRole("link", { name: "My Orgs" }).click();
    await expect(page).toHaveURL(/\/orgs$/);
    await expect(header.getByText("My orgs")).toBeVisible();

    await nav.getByRole("link", { name: "My Profile" }).click();
    await expect(page).toHaveURL(/\/profile$/);
    await expect(header.getByText("My profile")).toBeVisible();
    await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();

    await nav.getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: "Welcome" })).toBeVisible();
  });

  test("the FAB opens the create-cocktail screen and hides once there", async ({ page }) => {
    await registerFreshUser(page, { emailPrefix: "nav-fab", username: "navtester" });

    const fab = page.getByRole("link", { name: "New cocktail" });
    await expect(fab).toBeVisible();
    await fab.click();

    await expect(page).toHaveURL(/\/cocktails\/new$/);
    await expect(page.getByRole("link", { name: "New cocktail" })).toHaveCount(0);
  });

  test("clicking a search result card navigates to and renders its detail page", async ({ page }) => {
    await registerFreshUser(page, { emailPrefix: "nav-detail", username: "navtester" });

    // Bypasses the now-collapsed filter panel via URL params, same approach
    // already established in search-classics-badge.spec.ts.
    await page.goto(`/cocktails?scope=all&name=${encodeURIComponent("Old Fashioned")}`);
    const card = page.locator("[data-slot='card']", { hasText: "Old Fashioned" });
    await expect(card).toBeVisible();

    await card.click();

    await expect(page).toHaveURL(/\/cocktails\/[^/]+$/);
    await expect(page.getByRole("heading", { name: "Old Fashioned" })).toBeVisible();
    await expect(page.getByText("MixMasters", { exact: true })).toBeVisible();
  });
});
