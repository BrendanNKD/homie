import process from "node:process";
import { chromium } from "@playwright/test";

const baseUrl = process.argv[2];
if (!baseUrl || !baseUrl.startsWith("https://")) {
  console.error("Usage: node scripts/verify-deployment.mjs <https-url>");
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

const rootResponse = await fetch(baseUrl, { redirect: "follow" });
const rootHtml = await rootResponse.text();
const healthResponse = await fetch(new URL("/api/health", baseUrl), { redirect: "follow" });
const health = await healthResponse.json().catch(() => ({}));

const checks = {
  rootStatus: rootResponse.status === 200,
  healthStatus: healthResponse.status === 200 && health.status === "ok",
  headers: requiredHeaders.every((header) => Boolean(rootResponse.headers.get(header))),
  noServerSecretLeak: !/(?:DATABASE_URL|DIRECT_URL|postgres(?:ql)?:\/\/|pooler\.supabase\.com)/i.test(rootHtml),
};

const browser = await chromium.launch({ headless: true });
const viewports = [
  ["desktop", { width: 1440, height: 1000 }],
  ["mobile", { width: 390, height: 844 }],
];

try {
  for (const [name, viewport] of viewports) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    const errors = [];
    page.on("console", (message) => { if (message.type() === "error") errors.push(`console:${message.text()}`); });
    page.on("pageerror", (error) => errors.push(`page:${error.message}`));
    const response = await page.goto(baseUrl, { waitUntil: "networkidle" });
    const result = await page.evaluate(() => ({
      heading: document.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim(),
      moneyHeading: [...document.querySelectorAll("h2")].some((node) => node.textContent?.includes("The money picture")),
      cardsHeading: [...document.querySelectorAll("h2")].some((node) => node.textContent?.includes("What you’re keeping")),
      cards: document.querySelectorAll(".subscription-card").length,
      chartBars: document.querySelectorAll(".chart-column").length,
      currentSpend: document.body.innerText.includes("$37.97"),
      totalSpend: document.body.innerText.includes("$587.73"),
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      browserSecretLeak: /(?:DATABASE_URL|DIRECT_URL|postgres(?:ql)?:\/\/|pooler\.supabase\.com)/i.test(document.documentElement.innerHTML),
    }));
    checks[`${name}Ui`] = response?.status() === 200
      && result.heading === "Know what stays.Know what it costs."
      && result.moneyHeading
      && result.cardsHeading
      && result.cards === 4
      && result.chartBars === 6
      && result.currentSpend
      && result.totalSpend
      && !result.overflow
      && !result.browserSecretLeak
      && errors.length === 0;
    console.log(`${name}_cards=${result.cards} chart_bars=${result.chartBars} overflow=${result.overflow} errors=${errors.length}`);
    console.log(`${name}_heading=${JSON.stringify(result.heading)} money_heading=${result.moneyHeading} cards_heading=${result.cardsHeading} current=${result.currentSpend} total=${result.totalSpend} browser_secret_leak=${result.browserSecretLeak} response=${response?.status() ?? "none"}`);
    await context.close();
  }
} finally {
  await browser.close();
}

for (const [name, passed] of Object.entries(checks)) console.log(`${name}=${passed ? "pass" : "fail"}`);
if (Object.values(checks).some((passed) => !passed)) process.exitCode = 1;
