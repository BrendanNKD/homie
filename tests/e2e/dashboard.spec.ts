import { expect, test, type Page } from "@playwright/test";

const username = process.env.E2E_USERNAME!;
const password = process.env.E2E_PASSWORD!;
if (!username || !password) throw new Error("E2E_CREDENTIALS_MISSING");

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "The money picture" })).toBeVisible();
}

test("protected route redirects to login and retains security headers", async ({ page, request }) => {
  const response = await page.goto("/");
  expect(response).not.toBeNull();
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();

  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
});

test("invalid credentials show one generic error and create no session", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill("invalid-user");
  await page.getByLabel("Password").fill("invalid-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator(".form-alert")).toContainText("Unable to sign in");
  await expect(page).toHaveURL(/\/login$/);
});

test("valid login shows a genuine empty state and logout protects data", async ({ page }) => {
  await login(page);
  await expect(page.getByText("$0.00", { exact: true }).first()).toBeVisible();
  await expect(page.locator(".chart-column")).toHaveCount(6);
  await expect(page.getByRole("heading", { name: "No subscriptions yet" })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
});

test("owner can create, update price history, and remove a subscription", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith("desktop"), "Mutation journey runs once against shared test database");
  await login(page);
  const today = new Date().toISOString().slice(0, 10);

  await page.getByRole("button", { name: "Add subscription" }).first().click();
  await page.getByLabel("Name").fill("QA Service");
  await page.getByLabel("Category").fill("Testing");
  await page.getByLabel("Billing interval").selectOption("monthly");
  await page.getByLabel("Start date").fill(today);
  await page.getByLabel("Price", { exact: true }).fill("12.00");
  await page.getByLabel("Price effective date").fill(today);
  await page.getByLabel("Accent color").fill("#4455aa");
  await page.getByRole("button", { name: "Save subscription" }).click();

  const card = page.locator(".subscription-card").filter({ hasText: "QA Service" });
  await expect(card).toBeVisible();
  await expect(page.getByText("$12.00", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("$144.00", { exact: true })).toBeVisible();

  await card.getByRole("button", { name: "Edit QA Service" }).click();
  await page.getByLabel("Price", { exact: true }).fill("15.00");
  await page.getByLabel("Price effective date").fill(today);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(card.getByText("$15.00/mo", { exact: true })).toBeVisible();
  await expect(page.getByText("$180.00", { exact: true })).toBeVisible();

  await card.getByRole("button", { name: "Remove QA Service" }).click();
  await expect(page.getByRole("heading", { name: "Remove QA Service?" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(card).toBeVisible();
  await card.getByRole("button", { name: "Remove QA Service" }).click();
  await page.getByRole("button", { name: "Remove subscription" }).click();
  await expect(card).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "No subscriptions yet" })).toBeVisible();
});

test("mobile authenticated layout has no horizontal overflow", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith("mobile"), "Mobile-only responsive assertion");
  await login(page);
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});

test("login throttling blocks the configured account after repeated failures", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith("mobile"), "Abuse-control journey runs last against shared test database");
  await page.goto("/login");
  for (let attempt = 0; attempt < 5; attempt += 1) {
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill("incorrect-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.locator(".form-alert")).toContainText("Unable to sign in");
  }
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator(".form-alert")).toContainText("Unable to sign in");
  await expect(page).toHaveURL(/\/login$/);
});
