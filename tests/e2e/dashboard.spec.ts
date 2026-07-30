import { expect, test } from "@playwright/test";

test("database-backed dashboard renders spending aggregates and security headers", async ({ page, request }) => {
  const response = await page.goto("/");
  expect(response).not.toBeNull();
  expect(response?.status()).toBe(200);
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");

  const health = await request.get("/api/health");
  expect(health.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "The money picture" })).toBeVisible();
  await expect(page.getByText("$37.97", { exact: true }).first()).toBeVisible();
  await expect(page.locator(".chart-column")).toHaveCount(6);
});

test("subscription cards show current and past prices", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "What you’re keeping" })).toBeVisible();
  await expect(page.locator(".subscription-card")).toHaveCount(4);

  const netflix = page.locator(".subscription-card").filter({ hasText: "Netflix" });
  await expect(netflix.getByText("$22.99/mo", { exact: true })).toBeVisible();
  await expect(netflix.getByText("$19.99", { exact: true })).toBeVisible();
  await expect(netflix.getByText(/Subscribed for/)).toBeVisible();

  const spotify = page.locator(".subscription-card").filter({ hasText: "Spotify" });
  await expect(spotify.getByText("No previous price changes")).toBeVisible();
});

test("simplified MVP exposes no mutation, reminder, or search controls", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await expect(page.getByText("Add subscription", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Renewals", { exact: true })).toHaveCount(0);
});

test("mobile layout keeps both product areas within the viewport", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith("mobile"), "Mobile-only responsive assertion");
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "The money picture" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What you’re keeping" })).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});
