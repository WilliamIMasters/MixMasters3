import { expect, test, type Page } from "@playwright/test";

import { createOrgForCurrentUser, registerFreshUser } from "./helpers";

async function searchOldFashioned(page: Page, scope: "mine" | "org" | "all") {
  await page.goto(`/cocktails?scope=${scope}&name=${encodeURIComponent("Old Fashioned")}`);
}

test.describe("search: Mix Masters Classics badge", () => {
  test("Old Fashioned is MixMasters-badged only in the All scope, absent from My Specs and Org Specs", async ({
    page,
  }) => {
    await registerFreshUser(page, { emailPrefix: "search-classics", username: "searchtester" });

    // (a) All scope includes the seeded classic, badged.
    await searchOldFashioned(page, "all");
    const card = page.locator("[data-slot='card']", { hasText: "Old Fashioned" });
    await expect(card).toBeVisible();
    await expect(card.locator("[data-slot='badge']")).toHaveText("MixMasters");

    // (b) My Specs never shows a classic -- this user owns nothing.
    await searchOldFashioned(page, "mine");
    await expect(page.getByText("Old Fashioned", { exact: true })).toHaveCount(0);
    await expect(page.getByText("No cocktails match these filters.")).toBeVisible();

    // (c) Org Specs never shows a classic either, once this user has a real
    // (non-system) org to search -- provisioned directly via the API since
    // org creation itself isn't what this scenario is testing.
    await createOrgForCurrentUser(page, `Search Classics Bar ${Date.now()}`);
    await searchOldFashioned(page, "org");
    await expect(page.getByRole("combobox", { name: "Switch organisation" })).toBeVisible();
    await expect(page.getByText("Old Fashioned", { exact: true })).toHaveCount(0);
    await expect(page.getByText("No cocktails match these filters.")).toBeVisible();
  });
});
