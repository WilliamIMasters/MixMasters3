import { expect, test, type Page } from "@playwright/test";

import { getAccessToken, registerFreshUser } from "./helpers";

/** Decodes the JWT's `sub` claim (the user id) -- there's no dedicated
 * "who am I" endpoint the UI surfaces, and `MemberListRow` renders raw
 * `user_id`s (orgs-ui-design.md §3.2 has no display-name field to render
 * instead), so tests that need to identify "my own row" in the member list
 * decode it themselves, same as a JWT debugger would. */
async function getUserId(page: Page): Promise<string> {
  const token = await getAccessToken(page);
  const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString("utf-8")) as { sub: string };
  return payload.sub;
}

/** Locates a member row by the user id text `MemberListRow` renders, then
 * climbs two levels: the `user_id` span's parent is just the name+badge
 * group, its parent is the actual row (the flex container holding the
 * role control / Remove / Make Owner actions on the other side). */
function memberRow(page: Page, userId: string) {
  return page.getByText(userId, { exact: true }).locator("../..");
}

test.describe("orgs ownership flow", () => {
  test("create org, invite, accept, transfer ownership, remove old owner, create a menu", async ({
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

    // Invitee navigates into the org -- Members tab shows both members.
    await inviteePage.locator("[data-slot='card']", { hasText: orgName }).click();
    await inviteePage.waitForURL(new RegExp(`/orgs/${orgId}`));
    await expect(inviteePage.getByText(ownerUserId, { exact: true })).toBeVisible();
    await expect(inviteePage.getByText(inviteeUserId, { exact: true })).toBeVisible();
    await expect(inviteePage.getByText("Owner", { exact: true })).toBeVisible();

    // The owner's tab has been sitting on this page since before the invite
    // was accepted -- there's no live push between sessions (out of scope,
    // this app is React Query + a 30s staleTime, not websockets), so its
    // cached "pending invite" row won't turn into a real member row without
    // an explicit refetch. A reload is the simplest way to get a fresh
    // client-side QueryClient that refetches from the network.
    await page.reload();
    await expect(page.getByText(inviteeUserId, { exact: true })).toBeVisible();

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
    await expect(inviteePage.getByText(ownerUserId, { exact: true })).not.toBeVisible();

    // Menus tab: the new owner (a manager, so supervisor+) creates a menu.
    await inviteePage.getByRole("tab", { name: "Menus" }).click();
    await inviteePage.getByRole("button", { name: "Create menu", exact: true }).click();
    const menuName = `Summer Menu ${Date.now()}`;
    await inviteePage.getByLabel("Name").fill(menuName);
    await inviteePage.getByRole("button", { name: "Create menu", exact: true }).last().click();
    await expect(inviteePage.locator("[data-slot='card']", { hasText: menuName })).toBeVisible();
    await expect(inviteePage.locator("[data-slot='card']", { hasText: menuName })).toContainText("0 cocktails");

    await inviteeContext.close();
  });
});
