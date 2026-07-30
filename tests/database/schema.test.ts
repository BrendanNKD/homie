import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { after, before, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { SPENDING_QUERY, SUBSCRIPTIONS_QUERY } from "../../src/lib/db/query-text";

const database = new PGlite();
const migrationsDirectory = path.resolve("database/migrations");

async function migration(name: string) {
  return readFile(path.join(migrationsDirectory, name), "utf8");
}

before(async () => {
  await database.exec(await migration("001_schema.sql"));
  await database.exec(await migration("002_seed_test_data.sql"));
});

after(async () => {
  await database.close();
});

test("migrations and fictional seed are repeatable", async () => {
  await database.exec(await migration("001_schema.sql"));
  await database.exec(await migration("002_seed_test_data.sql"));

  const result = await database.query<{ subscriptions: number; prices: number; charges: number }>(`
    SELECT
      (SELECT count(*)::integer FROM subscriptions) AS subscriptions,
      (SELECT count(*)::integer FROM subscription_price_history) AS prices,
      (SELECT count(*)::integer FROM subscription_charges) AS charges
  `);
  assert.deepEqual(result.rows[0], { subscriptions: 4, prices: 6, charges: 29 });
});

test("database constraints reject invalid money and cadence", async () => {
  await assert.rejects(database.query(`
    INSERT INTO subscription_price_history (subscription_id, price, currency, effective_from)
    VALUES ('10000000-0000-4000-8000-000000000001', -1, 'USD', '2030-01-01')
  `));

  await assert.rejects(database.query(`
    INSERT INTO subscriptions (name, category, billing_interval, started_on, accent_color)
    VALUES ('Invalid', 'Test', 'weekly', CURRENT_DATE, '#112233')
  `));

  await assert.rejects(database.query(`
    INSERT INTO subscription_price_history (subscription_id, price, currency, effective_from)
    VALUES ('10000000-0000-4000-8000-000000000001', 30, 'USD', '2026-05-01')
  `));
});

test("derived commitment query returns six ordered months and auditable projections", async () => {
  const result = await database.query<{
    month_start: string;
    amount: string;
    current_month_spend: string;
    total_spend: string;
    as_of: string;
  }>(SPENDING_QUERY);

  assert.equal(result.rows.length, 6);
  assert.equal(result.rows.at(-1)?.month_start, "2026-07-01");
  assert.equal(Number(result.rows.at(-1)?.amount), 49.97);
  assert.equal(Number(result.rows[0]?.current_month_spend), 49.97);
  assert.equal(Number(result.rows[0]?.total_spend), 599.64);
});

test("subscription query selects latest prices and bounded history without N+1", async () => {
  const result = await database.query<{
    name: string;
    current_price: string;
    subscribed_days: number;
    past_prices: Array<{ price: string; currency: string; effectiveFrom: string }>;
  }>(SUBSCRIPTIONS_QUERY);

  assert.equal(result.rows.length, 4);
  const netflix = result.rows.find((row) => row.name === "Netflix");
  const spotify = result.rows.find((row) => row.name === "Spotify");
  assert.equal(Number(netflix?.current_price), 22.99);
  assert.equal(Number(netflix?.past_prices[0]?.price), 19.99);
  assert.deepEqual(spotify?.past_prices, []);
  assert.ok((netflix?.subscribed_days ?? 0) > 900);
});

test("supporting query indexes exist", async () => {
  const result = await database.query<{ indexname: string }>(`
    SELECT indexname FROM pg_indexes
    WHERE schemaname = 'public' AND indexname LIKE 'idx_%'
    ORDER BY indexname
  `);
  assert.deepEqual(result.rows.map((row) => row.indexname), [
    "idx_charges_charged_on",
    "idx_charges_subscription_charged_on",
    "idx_price_history_subscription_effective",
    "idx_subscriptions_active_order",
  ]);
});
