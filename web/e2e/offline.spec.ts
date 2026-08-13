import { expect, test } from "@playwright/test";

import { goOffline, registerFreshUser } from "./helpers";

test.describe("offline", () => {
  test("cached cocktail view renders and ingredient autocomplete still works with network disabled", async ({
    page,
    context,
  }) => {
    await registerFreshUser(page, { emailPrefix: "offline-view", username: "offlineviewer" });

    // The very first navigation to any page happens before the service
    // worker exists, so it's never itself intercepted/cached -- every route
    // needs at least one re-visit *after* `serviceWorker.ready` to actually
    // land in the SW's NetworkFirst navigation cache.
    await page.goto("/cocktails/new");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.goto("/cocktails/new");

    await page.getByLabel("Name").fill("Offline Old Fashioned");
    await page.getByRole("button", { name: "Stirred" }).click();
    // "Add ingredient line" lives on the Ingredients tab, not the default
    // Details tab.
    await page.getByRole("tab", { name: "Ingredients" }).click();
    await page.getByRole("button", { name: "Add ingredient line" }).click();
    await page.getByLabel("Search ingredient for line 1").focus();
    await page.keyboard.type("Bourbon");
    await page.getByText("Bourbon", { exact: true }).waitFor();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await page.getByLabel("Qty").fill("60");
    await page.getByLabel("Unit").fill("ml");
    await page.getByRole("button", { name: "Save cocktail" }).click();
    await page.waitForURL("/");

    // Populates the "mine" Dexie cache (this is the route's second visit's
    // worth of SW navigation caching too, at this point).
    await page.goto("/cocktails");
    await expect(page.getByText("Offline Old Fashioned")).toBeVisible();

    await goOffline(context);
    await page.reload();

    await expect(page.getByText("Offline Old Fashioned")).toBeVisible();
    await expect(page.getByText(/you.?re offline/i).first()).toBeVisible();

    await page.goto("/cocktails/new");
    // Fresh mount of the form -- tab state resets to Details, so this needs
    // the same Ingredients-tab switch as the pre-offline setup above.
    await page.getByRole("tab", { name: "Ingredients" }).click();
    await page.getByRole("button", { name: "Add ingredient line" }).click();
    await page.getByLabel("Search ingredient for line 1").focus();
    await page.keyboard.type("Bourbon");
    await expect(page.getByText("Bourbon", { exact: true })).toBeVisible();
  });

  test("create/edit controls show the offline state and are disabled with network disabled", async ({
    page,
    context,
  }) => {
    await registerFreshUser(page, { emailPrefix: "offline-write", username: "offlinewriter" });

    // Same two-visit reasoning as the scenario above: the first goto
    // predates the service worker, so it needs a second visit once the SW
    // is confirmed active before it's actually cached for an offline reload.
    await page.goto("/cocktails/new");
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.goto("/cocktails/new");

    await goOffline(context);
    await page.reload();

    await expect(page.getByText(/you.?re offline — connect to save this cocktail/i)).toBeVisible();
    await expect(page.getByRole("button", { name: "Save cocktail" })).toBeDisabled();
  });
});

test.describe("installability", () => {
  test("the manifest is served with the required fields and a service worker registers", async ({ page }) => {
    const response = await page.request.get("/manifest.webmanifest");
    expect(response.ok()).toBe(true);
    const manifest = await response.json();
    expect(manifest.name).toBeTruthy();
    expect(manifest.start_url).toBeTruthy();
    expect(manifest.display).toBe("standalone");
    expect(Array.isArray(manifest.icons) && manifest.icons.length).toBeTruthy();

    await page.goto("/");
    await page.evaluate(() => navigator.serviceWorker.ready);
    const hasRegistration = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      return registration !== undefined;
    });
    expect(hasRegistration).toBe(true);
  });
});
