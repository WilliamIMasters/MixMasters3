import { test } from "@playwright/test";

import { registerFreshUser } from "./helpers";

/**
 * Not an assertion-bearing spec -- this captures screenshots for the manual
 * review docs/design-system.md's own Self-Critique Checklist calls for
 * ("take actual screenshots... and look at them -- don't approve from code
 * alone"). No pixel-diff baseline; this repo has no visual-regression
 * tooling set up and adding one isn't in this milestone's scope.
 */
const VIEWPORTS = [
  { name: "mobile-390", width: 390, height: 844 },
  { name: "desktop-1280", width: 1280, height: 800 },
];

for (const viewport of VIEWPORTS) {
  test.describe(`design review @ ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("login screen", async ({ page }) => {
      await page.goto("/login");
      await page.screenshot({
        path: `e2e/design-review-screenshots/login-${viewport.name}.png`,
        fullPage: true,
      });
    });

    test("register screen", async ({ page }) => {
      await page.goto("/register");
      await page.screenshot({
        path: `e2e/design-review-screenshots/register-${viewport.name}.png`,
        fullPage: true,
      });
    });

    test("authenticated shell", async ({ page }) => {
      await registerFreshUser(page, { emailPrefix: `design-review-${viewport.name}`, username: "reviewer" });
      await page.goto("/cocktails");
      await page.screenshot({
        path: `e2e/design-review-screenshots/shell-${viewport.name}.png`,
        fullPage: true,
      });
    });

    test("create cocktail screen", async ({ page }) => {
      await registerFreshUser(page, {
        emailPrefix: `design-review-create-${viewport.name}`,
        username: "reviewer",
      });
      await page.goto("/cocktails/new");
      // Two rows, so the jigger-line divider between them (not around them)
      // and the mono/tabular-nums quantity styling are both visible.
      await page.getByRole("button", { name: "Add ingredient line" }).click();
      await page.getByRole("button", { name: "Add ingredient line" }).click();
      await page.getByLabel("Qty").first().fill("60");
      await page.getByLabel("Unit").first().fill("ml");
      await page.screenshot({
        path: `e2e/design-review-screenshots/create-cocktail-${viewport.name}.png`,
        fullPage: true,
      });

      // fullPage screenshots stitch the whole scrollable page into one
      // artificially-tall viewport, which pins `position: sticky` elements
      // to the bottom of *that*, not their true in-scroll position -- a
      // real but misleading artifact of the capture method, not the
      // product. A viewport-sized shot after a partial scroll shows the
      // mobile sticky action bar the way a user actually sees it, correctly
      // overlaying content beneath it rather than displacing it.
      if (viewport.name === "mobile-390") {
        await page.evaluate(() => window.scrollTo(0, 400));
        await page.screenshot({
          path: `e2e/design-review-screenshots/create-cocktail-${viewport.name}-scrolled.png`,
          fullPage: false,
        });
      }
    });
  });
}
