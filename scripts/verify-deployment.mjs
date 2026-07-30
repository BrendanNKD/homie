import process from "node:process";
import { chromium, expect } from "@playwright/test";
import { encode } from "next-auth/jwt";
import postgres from "postgres";

const baseUrl = process.argv[2];
const username = process.env.AUTH_USERNAME;
const sessionSecret = process.env.NEXTAUTH_SECRET;
const databaseUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!baseUrl?.startsWith("https://") || !username || !sessionSecret || sessionSecret.length < 32 || !databaseUrl) {
  console.error("Usage: load approved auth/database environment and pass an https URL.");
  process.exit(1);
}

const requiredHeaders = [
  "content-security-policy",
  "permissions-policy",
  "referrer-policy",
  "strict-transport-security",
  "x-content-type-options",
  "x-frame-options",
];
const secretPattern = /(?:DATABASE_URL|DIRECT_URL|AUTH_PASSWORD_HASH|NEXTAUTH_SECRET|postgres(?:ql)?:\/\/|pooler\.supabase\.com)/i;
const releaseName = `Release Verification ${Date.now().toString(36)}`;
const verificationStartedAt = new Date();
const parsedDatabaseUrl = new URL(databaseUrl);
const localDatabase = ["127.0.0.1", "localhost"].includes(parsedDatabaseUrl.hostname);
const sql = postgres(databaseUrl, { max: 1, prepare: false, ssl: localDatabase ? false : "require" });
const checks = {};

const rootResponse = await fetch(baseUrl, { redirect: "manual" });
const rootHtml = await rootResponse.text();
const location = rootResponse.headers.get("location") ?? "";
checks.unauthenticatedRedirect = [302, 303, 307, 308].includes(rootResponse.status) && /\/login$/.test(new URL(location, baseUrl).pathname);
checks.headers = requiredHeaders.every((header) => Boolean(rootResponse.headers.get(header)));
checks.noServerSecretLeak = !secretPattern.test(rootHtml);
const healthResponse = await fetch(new URL("/api/health", baseUrl));
const health = await healthResponse.json().catch(() => ({}));
checks.health = healthResponse.status === 200 && health.status === "ok";

const browser = await chromium.launch({ headless: true });
const publicErrors = [];
try {
  const publicContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const publicPage = await publicContext.newPage();
  publicPage.on("console", (message) => { if (message.type() === "error") publicErrors.push(message.text()); });
  publicPage.on("pageerror", (error) => publicErrors.push(error.message));
  await publicPage.goto(new URL("/login", baseUrl).href, { waitUntil: "networkidle" });
  checks.loginPage = await publicPage.getByRole("heading", { name: "Welcome back" }).isVisible();
  await publicPage.getByLabel("Username").fill("invalid-release-user");
  await publicPage.getByLabel("Password").fill("invalid-release-password");
  await publicPage.getByRole("button", { name: "Sign in" }).click();
  await expect(publicPage.locator(".form-alert")).toContainText("Unable to sign in");
  checks.genericInvalidLogin = /\/login$/.test(publicPage.url());
  const expectedInvalidLoginErrors = publicErrors.filter((message) => /^Failed to load resource: the server responded with a status of 401 \(\)$/.test(message));
  const unexpectedPublicErrors = publicErrors.filter((message) => !expectedInvalidLoginErrors.includes(message));
  checks.publicBrowserErrors = unexpectedPublicErrors.length === 0;
  checks.expectedInvalidLogin401 = expectedInvalidLoginErrors.length === 1;
  checks.publicNoSecretLeak = !secretPattern.test(await publicPage.content());
  await publicContext.close();

  const token = await encode({ token: { name: username, sub: "owner" }, secret: sessionSecret, maxAge: 15 * 60 });
  const cookie = {
    name: "__Secure-next-auth.session-token",
    value: token,
    domain: new URL(baseUrl).hostname,
    path: "/",
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
  };

  const ownerContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await ownerContext.addCookies([cookie]);
  const ownerPage = await ownerContext.newPage();
  const ownerErrors = [];
  ownerPage.on("console", (message) => { if (message.type() === "error") ownerErrors.push("console"); });
  ownerPage.on("pageerror", () => ownerErrors.push("page"));
  await ownerPage.goto(baseUrl, { waitUntil: "networkidle" });
  checks.sessionAuthorized = /\/$/.test(ownerPage.url()) && await ownerPage.getByRole("heading", { name: "The money picture" }).isVisible();
  checks.emptyState = await ownerPage.getByRole("heading", { name: "No subscriptions yet" }).isVisible()
    && await ownerPage.locator(".chart-column").count() === 6;

  const today = new Date().toISOString().slice(0, 10);
  await ownerPage.getByRole("button", { name: "Add subscription" }).first().click();
  await ownerPage.getByLabel("Name").fill(releaseName);
  await ownerPage.getByLabel("Category").fill("Release QA");
  await ownerPage.getByLabel("Billing interval").selectOption("monthly");
  await ownerPage.getByLabel("Start date").fill(today);
  await ownerPage.getByLabel("Price", { exact: true }).fill("12.00");
  await ownerPage.getByLabel("Price effective date").fill(today);
  await ownerPage.getByLabel("Accent color").fill("#4455aa");
  await ownerPage.getByRole("button", { name: "Save subscription" }).click();
  const card = ownerPage.locator(".subscription-card").filter({ hasText: releaseName });
  await expect(card).toBeVisible();
  checks.createAndGraph = await ownerPage.getByText("$144.00", { exact: true }).isVisible();

  await card.getByRole("button", { name: `Edit ${releaseName}` }).click();
  await ownerPage.getByLabel("Price", { exact: true }).fill("15.00");
  await ownerPage.getByLabel("Price effective date").fill(today);
  await ownerPage.getByRole("button", { name: "Save changes" }).click();
  await expect(card.getByText("$15.00/mo", { exact: true })).toBeVisible();
  await expect(ownerPage.getByText("$180.00", { exact: true })).toBeVisible();
  checks.priceUpdateAndGraph = true;

  await card.getByRole("button", { name: `Remove ${releaseName}` }).click();
  await ownerPage.getByRole("button", { name: "Remove subscription" }).click();
  await expect(card).toHaveCount(0);
  checks.removeAndEmptyState = await ownerPage.getByRole("heading", { name: "No subscriptions yet" }).isVisible();
  const desktopDimensions = await ownerPage.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  checks.desktopUi = desktopDimensions.scroll <= desktopDimensions.width && ownerErrors.length === 0 && !secretPattern.test(await ownerPage.content());

  await ownerPage.getByRole("button", { name: "Sign out" }).click();
  await expect(ownerPage).toHaveURL(/\/login/);
  checks.logout = new URL(ownerPage.url()).pathname === "/login";
  await ownerContext.close();

  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await mobileContext.addCookies([cookie]);
  const mobilePage = await mobileContext.newPage();
  const mobileErrors = [];
  mobilePage.on("console", (message) => { if (message.type() === "error") mobileErrors.push("console"); });
  mobilePage.on("pageerror", () => mobileErrors.push("page"));
  await mobilePage.goto(baseUrl, { waitUntil: "networkidle" });
  const mobileDimensions = await mobilePage.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  checks.mobileUi = mobileDimensions.scroll <= mobileDimensions.width && mobileErrors.length === 0 && !secretPattern.test(await mobilePage.content());
  await mobileContext.close();
} catch (error) {
  console.error(`production_browser_verification=${error instanceof Error ? error.message : "failed"}`);
  process.exitCode = 1;
} finally {
  await sql`DELETE FROM subscriptions WHERE name = ${releaseName}`;
  await sql`DELETE FROM auth_login_throttles WHERE updated_at >= ${verificationStartedAt}`;
  const [remaining] = await sql`
    SELECT
      (SELECT count(*)::integer FROM subscriptions WHERE name = ${releaseName}) AS subscriptions,
      (SELECT count(*)::integer FROM auth_login_throttles WHERE updated_at >= ${verificationStartedAt}) AS throttles
  `;
  checks.targetedCleanup = remaining.subscriptions === 0 && remaining.throttles === 0;
  await sql.end({ timeout: 5 });
  await browser.close();
}

for (const [name, passed] of Object.entries(checks)) console.log(`${name}=${passed ? "pass" : "fail"}`);
if (publicErrors?.length) {
  const safeErrors = publicErrors.map((message) => secretPattern.test(message) ? "[REDACTED]" : message.slice(0, 300));
  console.log(`public_error_messages=${JSON.stringify(safeErrors)}`);
}
if (Object.values(checks).some((passed) => !passed)) process.exitCode = 1;
