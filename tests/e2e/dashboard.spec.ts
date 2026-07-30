import { expect, test } from "@playwright/test";

test("dashboard presents consistent seeded metrics and security headers", async ({ page }) => {
  const response = await page.goto("/");
  expect(response).not.toBeNull();
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response?.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");

  await expect(page.getByRole("heading", { name: "Good morning, Alex." })).toBeVisible();
  await expect(page.getByText("$72.47", { exact: true })).toBeVisible();
  await expect(page.getByText("$870", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Subscriptions" })).toBeVisible();
  await expect(page.getByRole("row", { name: /Netflix/ })).toBeVisible();
});

test("search offers an empty-state recovery", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("textbox", { name: "Search subscriptions" }).fill("does-not-exist");
  await expect(page.getByRole("heading", { name: "No subscriptions found" })).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("row", { name: /Netflix/ })).toBeVisible();
});

test("add-subscription validation and success update the dashboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add subscription" }).click();
  await page.getByRole("button", { name: "Add to dashboard" }).click();
  await expect(page.getByText("Enter a subscription name.")).toBeVisible();
  await expect(page.getByText("Enter a price between $0.01 and $10,000.")).toBeVisible();
  await expect(page.getByText("Choose the next renewal date.")).toBeVisible();

  await page.getByRole("textbox", { name: /Name/ }).fill("Adobe Creative Cloud");
  await page.getByRole("spinbutton", { name: /Price/ }).fill("19.99");
  await page.getByLabel("Next renewal").fill("2026-08-20");
  await page.getByRole("button", { name: "Add to dashboard" }).click();

  await expect(page.getByRole("status")).toContainText("Adobe Creative Cloud was added");
  await expect(page.getByText("$92.46", { exact: true })).toBeVisible();
  await expect(page.getByRole("row", { name: /Adobe Creative Cloud/ })).toBeVisible();
});

test("mobile dashboard has no viewport overflow and keeps primary actions usable", async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith("mobile"), "Mobile-only responsive assertion");
  await page.goto("/");
  await expect(page.locator(".mobile-brand")).toBeVisible();
  await expect(page.locator(".sidebar")).toBeHidden();
  await expect(page.getByRole("button", { name: "Add subscription" })).toBeVisible();
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport);
});
