import process from "node:process";
import postgres from "postgres";
import { SPENDING_QUERY, SUBSCRIPTIONS_QUERY } from "../src/lib/db/query-text.ts";

const databaseUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("Verification blocked: DIRECT_URL or DATABASE_URL is required.");
  process.exit(1);
}

const sql = postgres(databaseUrl, {
  max: 1,
  prepare: false,
  ssl: "require",
  connect_timeout: 15,
  idle_timeout: 5,
  onnotice: () => undefined,
});

function planNodes(value) {
  const nodes = new Set();
  function visit(node) {
    if (!node || typeof node !== "object") return;
    if (typeof node["Node Type"] === "string") nodes.add(node["Node Type"]);
    for (const child of node.Plans ?? []) visit(child);
  }
  visit(value);
  return [...nodes].sort().join(",");
}

try {
  const [counts] = await sql`
    SELECT
      (SELECT count(*)::integer FROM subscriptions) AS subscriptions,
      (SELECT count(*)::integer FROM subscription_price_history) AS prices,
      (SELECT count(*)::integer FROM subscription_charges) AS charges,
      (SELECT count(*)::integer FROM subtrack_migrations) AS migrations
  `;
  const spending = await sql.unsafe(SPENDING_QUERY);
  const subscriptions = await sql.unsafe(SUBSCRIPTIONS_QUERY);
  const spendingPlan = await sql.unsafe(`EXPLAIN (FORMAT JSON) ${SPENDING_QUERY}`);
  const subscriptionsPlan = await sql.unsafe(`EXPLAIN (FORMAT JSON) ${SUBSCRIPTIONS_QUERY}`);
  const current = spending.at(-1);

  const checks = {
    tlsRequiredConnection: true,
    subscriptions: counts.subscriptions === 4,
    prices: counts.prices === 6,
    charges: counts.charges === 29,
    migrations: counts.migrations === 2,
    months: spending.length === 6,
    currentMonth: Number(current?.current_month_spend) === 37.97,
    totalSpend: Number(current?.total_spend) === 587.73,
    cards: subscriptions.length === 4,
  };

  for (const [name, passed] of Object.entries(checks)) {
    console.log(`${name}=${passed ? "pass" : "fail"}`);
  }
  console.log(`spending_plan_nodes=${planNodes(spendingPlan[0]?.["QUERY PLAN"]?.[0]?.Plan)}`);
  console.log(`subscriptions_plan_nodes=${planNodes(subscriptionsPlan[0]?.["QUERY PLAN"]?.[0]?.Plan)}`);

  if (Object.values(checks).some((passed) => !passed)) process.exitCode = 1;
} catch (error) {
  const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "unknown";
  console.error(`Remote database verification failed: ${code}`);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
