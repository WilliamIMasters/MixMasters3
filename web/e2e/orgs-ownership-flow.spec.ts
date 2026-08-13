import { expect, test, type Page } from "@playwright/test";

import { getAccessToken, registerFreshUser } from "./helpers";

/** Decodes the JWT's `sub` claim (the user id) -- there's no dedicated
 * "who am I" endpoint the UI surfaces. Used only to scope row lookups via
 * `data-user-id`, not for display (the member list shows usernames). */
async function getUserId(page: Page): Promise<string> {
  const token = await getAccessToken(page);
  const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString("utf-8")) as { sub: string };
  return payload.sub;
}

/** Locates a member row by its `data-user-id` attribute -- independent of
 * the row's display text (username), which two different test users could
 * even coincidentally share (usernames aren't enforced unique). */
function memberRow(page: Page, userId: string) {
  return page.locator(`[data-user-id="${userId}"]`);
}

test.describe("orgs ownership flow", () => {
  test("create org, invite, accept, transfer ownership, remove old owner, manage a menu", async ({
    page,
    browser,
  }) => {
    const orgName = `Ownership Flow Bar ${Date.now()}`;

    // Invitee registers first -- invites resolve against an existing user's
    // email (orgs-ui-design.md §2.4/§3.2: no invite-by-nonexistent-email
    // path), so they must exist before the owner sends the invite.
    const inviteeContext = await browser.newContext();
    const inviteePage = await inviteeContext.newPage();
    const inviteeEmail = await registerFreshUser(inviteePage, {
      emailPrefix: "orgs-flow-invitee",
      username: "flowinvitee",
    });
    const inviteeUserId = await getUserId(inviteePage);

    // Owner: register, create the org via the real UI (not the API-only
    // helpers other specs use), confirming the CreateOrgDialog scope-gap
    // fill from Milestone D actually works end to end.
    await registerFreshUser(page, { emailPrefix: "orgs-flow-owner", username: "flowowner" });
    const ownerUserId = await getUserId(page);

    await page.goto("/orgs");
    await page.getByRole("button", { name: "Create org", exact: true }).click();
    await page.getByLabel("Name").fill(orgName);
    await page.getByRole("button", { name: "Create org", exact: true }).last().click();
    await expect(page.locator("[data-slot='card']", { hasText: orgName })).toBeVisible();

    await page.locator("[data-slot='card']", { hasText: orgName }).click();
    await page.waitForURL(/\/orgs\/[^/?]+/);
    const orgId = page.url().split("/orgs/")[1].split(/[/?]/)[0];

    // The owner's own row shows their username (not a raw user id) and is
    // highlighted as the current user.
    await expect(memberRow(page, ownerUserId)).toContainText("flowowner");
    await expect(memberRow(page, ownerUserId)).toHaveClass(/bg-muted\/50/);

    // Members tab is the default -- send the invite.
    await page.getByLabel("Invite by email").fill(inviteeEmail);
    await page.getByRole("button", { name: "Send Invite" }).click();
    await expect(page.getByLabel("Invite by email")).toHaveValue("");

    // Invitee sees the pending-invite card on /orgs (not navigated away),
    // opens the response dialog, and accepts.
    await inviteePage.goto("/orgs");
    await expect(inviteePage.getByText(orgName)).toBeVisible();
    await expect(inviteePage.getByText("Invited by flowowner")).toBeVisible();
    await inviteePage.getByText(orgName).click();
    await expect(inviteePage.getByRole("dialog")).toContainText(orgName);
    await inviteePage.getByRole("button", { name: "Accept" }).click();
    await expect(inviteePage.getByRole("dialog")).not.toBeVisible();

    // The org now shows in the invitee's own list, as bartender.
    await expect(inviteePage.locator("[data-slot='card']", { hasText: orgName })).toBeVisible();

    // Invitee navigates into the org -- Members tab shows both members by
    // username, and only the invitee's own row is highlighted.
    await inviteePage.locator("[data-slot='card']", { hasText: orgName }).click();
    await inviteePage.waitForURL(new RegExp(`/orgs/${orgId}`));
    await expect(memberRow(inviteePage, ownerUserId)).toContainText("flowowner");
    await expect(memberRow(inviteePage, inviteeUserId)).toContainText("flowinvitee");
    await expect(memberRow(inviteePage, inviteeUserId)).toHaveClass(/bg-muted\/50/);
    await expect(memberRow(inviteePage, ownerUserId)).not.toHaveClass(/bg-muted\/50/);
    await expect(page.getByText("Owner", { exact: true })).toBeVisible();

    // The owner's tab has been sitting on this page since before the invite
    // was accepted -- there's no live push between sessions (out of scope,
    // this app is React Query + a 30s staleTime, not websockets), so its
    // cached "pending invite" row won't turn into a real member row without
    // an explicit refetch. A reload is the simplest way to get a fresh
    // client-side QueryClient that refetches from the network.
    await page.reload();
    await expect(memberRow(page, inviteeUserId)).toContainText("flowinvitee");

    // Owner transfers ownership to the invitee (still on the owner's own
    // page/session, viewing the same org).
    await memberRow(page, inviteeUserId).getByRole("button", { name: "Make Owner" }).click();
    await expect(page.getByRole("dialog")).toContainText("Transfer ownership?");
    await page.getByRole("button", { name: "Transfer ownership" }).click();
    await expect(page.getByRole("dialog")).not.toBeVisible();

    // Confirm the transfer round-tripped: the invitee's own row now carries
    // the Owner badge instead of the original owner's.
    await expect(memberRow(page, inviteeUserId).getByText("Owner", { exact: true })).toBeVisible();
    await expect(memberRow(page, ownerUserId).getByText("Owner", { exact: true })).not.toBeVisible();

    // The invitee is now the owner -- reload their session's view (a fresh
    // page load, not a stale client-side cache) and remove the old owner,
    // who's now just a regular manager and no longer protected.
    await inviteePage.reload();
    await memberRow(inviteePage, ownerUserId).getByRole("button", { name: "Remove" }).click();
    await expect(inviteePage.locator(`[data-user-id="${ownerUserId}"]`)).not.toBeVisible();

    // Menus tab: the new owner (a manager, so supervisor+) creates a menu,
    // opens it, renames it, then deletes it.
    await inviteePage.getByRole("tab", { name: "Menus" }).click();
    await inviteePage.getByRole("button", { name: "Create menu", exact: true }).click();
    const menuName = `Summer Menu ${Date.now()}`;
    await inviteePage.getByLabel("Name").fill(menuName);
    await inviteePage.getByRole("button", { name: "Create menu", exact: true }).last().click();
    await expect(inviteePage.locator("[data-slot='card']", { hasText: menuName })).toBeVisible();
    await expect(inviteePage.locator("[data-slot='card']", { hasText: menuName })).toContainText("0 cocktails");

    await inviteePage.locator("[data-slot='card']", { hasText: menuName }).click();
    await inviteePage.waitForURL(/\/orgs\/[^/]+\/menus\/[^/]+$/);
    await expect(inviteePage.getByRole("heading", { name: menuName })).toBeVisible();
    await expect(inviteePage.getByText("No cocktails match these filters.")).toBeVisible();

    const renamedMenuName = `${menuName} (renamed)`;
    await inviteePage.getByRole("button", { name: "Rename" }).click();
    const renameDialog = inviteePage.getByRole("dialog");
    await renameDialog.getByLabel("Name").fill(renamedMenuName);
    await renameDialog.getByRole("button", { name: "Save changes" }).click();
    await expect(inviteePage.getByRole("heading", { name: renamedMenuName })).toBeVisible();

    await inviteePage.getByRole("button", { name: "Delete" }).click();
    const deleteDialog = inviteePage.getByRole("dialog");
    await deleteDialog.getByRole("button", { name: "Delete menu" }).click();
    await inviteePage.waitForURL(/\/orgs\/[^/]+\?tab=menus$/);
    await expect(inviteePage.locator("[data-slot='card']", { hasText: renamedMenuName })).not.toBeVisible();

    await inviteeContext.close();
  });
});
