import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { SPENDING_QUERY } from "../../src/lib/db/query-text";

async function migratedDatabase() {
  const db = new PGlite();
  for (const name of (await readdir(join(process.cwd(), "database/migrations"))).filter((file) => file.endsWith(".sql")).sort()) {
    await db.exec(await readFile(join(process.cwd(), "database/migrations", name), "utf8"));
  }
  return db;
}

test("authenticated-management migration removes exactly the known fictional dataset", async () => {
  const db = await migratedDatabase();
  try {
    const subscriptions = await db.query<{ count: number }>("SELECT count(*)::integer AS count FROM subscriptions");
    const prices = await db.query<{ count: number }>("SELECT count(*)::integer AS count FROM subscription_price_history");
    const charges = await db.query<{ count: number }>("SELECT count(*)::integer AS count FROM subscription_charges");
    assert.equal(subscriptions.rows[0].count, 0);
    assert.equal(prices.rows[0].count, 0);
    assert.equal(charges.rows[0].count, 0);
  } finally {
    await db.close();
  }
});

test("cleanup migration preserves unrelated subscription data", async () => {
  const db = new PGlite();
  try {
    await db.exec(await readFile(join(process.cwd(), "database/migrations/001_schema.sql"), "utf8"));
    await db.exec(await readFile(join(process.cwd(), "database/migrations/002_seed_test_data.sql"), "utf8"));
    await db.exec(`
      INSERT INTO subscriptions (id, name, category, billing_interval, started_on, display_order)
      VALUES ('30000000-0000-4000-8000-000000000001', 'Preserved', 'Test', 'monthly', CURRENT_DATE, 99);
      INSERT INTO subscription_price_history (subscription_id, price, currency, effective_from)
      VALUES ('30000000-0000-4000-8000-000000000001', 9, 'USD', CURRENT_DATE);
      INSERT INTO subscription_charges (subscription_id, amount, currency, charged_on)
      VALUES ('30000000-0000-4000-8000-000000000001', 9, 'USD', CURRENT_DATE);
    `);
    await db.exec(await readFile(join(process.cwd(), "database/migrations/003_authenticated_management.sql"), "utf8"));
    const counts = await db.query<{ subscriptions: number; prices: number; charges: number }>(`
      SELECT
        (SELECT count(*)::integer FROM subscriptions) AS subscriptions,
        (SELECT count(*)::integer FROM subscription_price_history) AS prices,
        (SELECT count(*)::integer FROM subscription_charges) AS charges
    `);
    assert.deepEqual(counts.rows[0], { subscriptions: 1, prices: 1, charges: 1 });
  } finally {
    await db.close();
  }
});

test("spending query derives monthly equivalents from subscriptions and price history", async () => {
  const db = await migratedDatabase();
  try {
    await db.exec("DELETE FROM subscription_charges; DELETE FROM subscription_price_history; DELETE FROM subscriptions;");
    await db.exec(`
      INSERT INTO subscriptions (id, name, category, billing_interval, started_on, display_order)
      VALUES
        ('20000000-0000-4000-8000-000000000001', 'Monthly', 'Test', 'monthly', CURRENT_DATE - 365, 1),
        ('20000000-0000-4000-8000-000000000002', 'Annual', 'Test', 'annual', CURRENT_DATE - 365, 2);
      INSERT INTO subscription_price_history (subscription_id, price, currency, effective_from)
      VALUES
        ('20000000-0000-4000-8000-000000000001', 12, 'USD', CURRENT_DATE - 365),
        ('20000000-0000-4000-8000-000000000002', 120, 'USD', CURRENT_DATE - 365);
    `);
    const result = await db.query<{ amount: string; current_month_spend: string; total_spend: string }>(SPENDING_QUERY);
    assert.equal(result.rows.length, 6);
    assert.equal(Number(result.rows.at(-1)?.amount), 22);
    assert.equal(Number(result.rows.at(-1)?.current_month_spend), 22);
    assert.equal(Number(result.rows.at(-1)?.total_spend), 264);
  } finally {
    await db.close();
  }
});

test("spending query applies historical effective prices to the correct months", async () => {
  const db = await migratedDatabase();
  try {
    await db.exec(`
      INSERT INTO subscriptions (id, name, category, billing_interval, started_on, display_order)
      VALUES ('20000000-0000-4000-8000-000000000003', 'Changing', 'Test', 'monthly', '2026-01-01', 1);
      INSERT INTO subscription_price_history (subscription_id, price, currency, effective_from)
      VALUES
        ('20000000-0000-4000-8000-000000000003', 10, 'USD', '2026-01-01'),
        ('20000000-0000-4000-8000-000000000003', 15, 'USD', '2026-07-01');
    `);
    const result = await db.query<{ month_start: string; amount: string }>(SPENDING_QUERY);
    assert.equal(Number(result.rows.find((row) => row.month_start === "2026-06-01")?.amount), 10);
    assert.equal(Number(result.rows.find((row) => row.month_start === "2026-07-01")?.amount), 15);
  } finally {
    await db.close();
  }
});
