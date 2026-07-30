import type { BrowserContext, Page } from "@playwright/test";

/**
 * Registration setup shared across specs -- not itself part of any timed or
 * assertion-bearing scenario.
 */
export async function registerFreshUser(
  page: Page,
  options?: { emailPrefix?: string; username?: string },
): Promise<string> {
  const emailPrefix = options?.emailPrefix ?? "e2e";
  const username = options?.username ?? "e2euser";
  const email = `${emailPrefix}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`;

  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill("password12345");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("/");
  return email;
}

const API_BASE_URL = process.env.PLAYWRIGHT_API_URL ?? "http://localhost:8080";

interface PersistedAuthState {
  state: { accessToken: string | null };
}

/** Reads the access token zustand's `persist` middleware wrote to
 * localStorage during registration/login, for specs that need to make a
 * direct API call outside the UI (e.g. provisioning an org as test setup). */
export async function getAccessToken(page: Page): Promise<string> {
  const raw = await page.evaluate(() => localStorage.getItem("cocktail-spec-auth"));
  if (!raw) {
    throw new Error("No persisted auth session found in localStorage");
  }
  const parsed = JSON.parse(raw) as PersistedAuthState;
  if (!parsed.state.accessToken) {
    throw new Error("Persisted auth session has no accessToken");
  }
  return parsed.state.accessToken;
}

/**
 * `context.setOffline(true)` alone only blocks network requests -- it does
 * NOT reliably flip the `navigator.onLine` DOM property the way real
 * browsers do when actual connectivity is lost (a known Playwright/CDP
 * limitation, not a product bug). Specs asserting on `navigator.onLine`-based
 * UI (the offline banner, disabled Save button) need both.
 */
export async function goOffline(context: BrowserContext): Promise<void> {
  await context.setOffline(true);
  await context.addInitScript(() => {
    Object.defineProperty(window.navigator, "onLine", { get: () => false, configurable: true });
  });
}

export async function createOrgForCurrentUser(page: Page, name: string): Promise<string> {
  const accessToken = await getAccessToken(page);
  const response = await page.request.post(`${API_BASE_URL}/orgs`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    data: { name, description: null },
  });
  if (!response.ok()) {
    throw new Error(`Failed to create org: ${response.status()} ${await response.text()}`);
  }
  const body = (await response.json()) as { id: string };
  return body.id;
}

/** Same provisioning as `createOrgForCurrentUser`, but also returns the
 * invite code -- needed by specs that need a second, lower-privileged
 * member in the same org (e.g. proving a bartender can view but not edit an
 * org cocktail). The creator becomes that org's manager automatically. */
export async function createOrgWithInvite(page: Page, name: string): Promise<{ orgId: string; inviteCode: string }> {
  const accessToken = await getAccessToken(page);
  const response = await page.request.post(`${API_BASE_URL}/orgs`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    data: { name, description: null },
  });
  if (!response.ok()) {
    throw new Error(`Failed to create org: ${response.status()} ${await response.text()}`);
  }
  const body = (await response.json()) as { id: string; invite_code: string };
  return { orgId: body.id, inviteCode: body.invite_code };
}

/** Joins the current (already-authenticated) user to an org as a bartender
 * -- the default role a join grants, per the API's own role matrix tests. */
export async function joinOrgForCurrentUser(page: Page, inviteCode: string): Promise<void> {
  const accessToken = await getAccessToken(page);
  const response = await page.request.post(`${API_BASE_URL}/orgs/join`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    data: { invite_code: inviteCode },
  });
  if (!response.ok()) {
    throw new Error(`Failed to join org: ${response.status()} ${await response.text()}`);
  }
}
