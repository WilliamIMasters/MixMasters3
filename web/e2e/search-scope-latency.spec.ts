import { expect, test } from "@playwright/test";

import { registerFreshUser } from "./helpers";

test.describe("search page under normal (non-offline) latency", () => {
  test("filters and scope controls stay enabled, and no false 'offline' message appears, while a search request is merely slow", async ({
    page,
  }) => {
    await registerFreshUser(page, { emailPrefix: "search-latency", username: "searchlatency" });

    // Visit once first so the Dexie "mine" default-browse cache is
    // genuinely populated -- the bug this guards against only appears once
    // there's a real cache entry racing against a live, in-flight (not
    // failed) fetch. networkidle alone isn't enough: the cache write-through
    // is an async IndexedDB write that happens after the network settles,
    // not itself a network request -- give it a moment to actually land.
    await page.goto("/cocktails");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);

    // Artificial latency on the real search API -- simulates a slow but
    // healthy connection, not an offline one. The IndexedDB read is local
    // and near-instant, so this reliably puts the live request "still in
    // flight" at the moment of the assertions below.
    await page.route("**/cocktails?scope=**", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.continue();
    });

    // Anchored to the actual intercepted request firing, not a blind
    // timeout guess -- deterministically mid-flight regardless of machine
    // speed, since the route handler above always delays 500ms before
    // continuing it, and this resolves the instant the request is SENT,
    // well before that delay elapses.
    await Promise.all([
      page.waitForRequest((req) => req.url().includes("/cocktails?scope=")),
      page.goto("/cocktails"),
    ]);

    // Plain, non-retrying reads, not `expect(locator).toBeVisible()`/
    // `.toBeEnabled()` -- those web-first assertions auto-retry for up to
    // 5s by default, which would keep polling past the 500ms artificial
    // delay and pass once the request finally resolves, completely masking
    // a transient bug like this one. This needs a snapshot of the state
    // *right now*, mid-flight.
    expect(await page.getByText(/you.?re offline/i).isVisible()).toBe(false);
    expect(await page.getByLabel("Search cocktails").isDisabled()).toBe(false);

    const scope = page.getByRole("group", { name: "Scope" });
    expect(await scope.getByRole("button", { name: "Mine" }).isDisabled()).toBe(false);
    expect(await scope.getByRole("button", { name: "All" }).isDisabled()).toBe(false);

    // And switching scope while a request is in flight still actually
    // works -- the regression this was filed over. This one SHOULD
    // auto-retry/settle normally, since it's checking the eventual result
    // of a real click, not a transient mid-flight state.
    await scope.getByRole("button", { name: "All" }).click();
    await expect(scope.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
  });
});
