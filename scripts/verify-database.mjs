import process from "node:process";
import postgres from "postgres";
import { SPENDING_QUERY, SUBSCRIPTIONS_QUERY } from "../src/lib/db/query-text.ts";

const databaseUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("Verification blocked: DIRECT_URL or DATABASE_URL is required.");
  process.exit(1);
}

const parsedDatabaseUrl = new URL(databaseUrl);
const localConnection = ["127.0.0.1", "localhost"].includes(parsedDatabaseUrl.hostname);

const sslPolicy = localConnection ? false : "require";

const sql = postgres(databaseUrl, {
  max: 1,
  prepare: false,
  ssl: sslPolicy,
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
      (SELECT count(*)::integer FROM subtrack_migrations) AS migrations,
      to_regclass('public.auth_login_throttles') IS NOT NULL AS throttle_table,
      to_regclass('public.idx_auth_login_throttles_updated_at') IS NOT NULL AS throttle_cleanup_index
  `;
  const clientRequiresEncryptedTransport = localConnection || sql.options.ssl === "require";
  const spending = await sql.unsafe(SPENDING_QUERY);
  const subscriptions = await sql.unsafe(SUBSCRIPTIONS_QUERY);
  const spendingPlan = await sql.unsafe(`EXPLAIN (FORMAT JSON) ${SPENDING_QUERY}`);
  const subscriptionsPlan = await sql.unsafe(`EXPLAIN (FORMAT JSON) ${SUBSCRIPTIONS_QUERY}`);
  const current = spending.at(-1);

  const checks = {
    clientRequiresEncryptedTransport: Boolean(clientRequiresEncryptedTransport),
    subscriptions: counts.subscriptions === 0,
    prices: counts.prices === 0,
    charges: counts.charges === 0,
    migrations: counts.migrations === 3,
    throttleTable: counts.throttle_table === true,
    throttleCleanupIndex: counts.throttle_cleanup_index === true,
    months: spending.length === 6,
    currentCommitment: Number(current?.current_month_spend) === 0,
    annualCommitment: Number(current?.total_spend) === 0,
    cards: subscriptions.length === 0,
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
