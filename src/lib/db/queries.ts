import "server-only";

import { getDatabase } from "./client";
import { SPENDING_QUERY, SUBSCRIPTIONS_QUERY } from "./query-text";
import type { DashboardData, PriceHistoryItem } from "./types";

type SpendingRow = {
  month_start: string;
  amount: string;
  current_month_spend: string;
  total_spend: string;
  as_of: string;
};

type SubscriptionRow = {
  id: string;
  name: string;
  category: string;
  billing_interval: "monthly" | "annual";
  started_on: string;
  subscribed_days: number;
  accent_color: string;
  current_price: string;
  current_price_since: string;
  currency: string;
  past_prices: Array<{ price: string; currency: string; effectiveFrom: string }>;
};

export async function getDashboardData(): Promise<DashboardData> {
  const sql = getDatabase();
  const [spendingRows, subscriptionRows] = await sql.begin("read only", async (transaction) => {
    const spending = await transaction.unsafe<SpendingRow[]>(SPENDING_QUERY);
    const subscriptions = await transaction.unsafe<SubscriptionRow[]>(SUBSCRIPTIONS_QUERY);
    return [spending, subscriptions] as const;
  });

  const totals = spendingRows[0];
  if (!totals) throw new Error("SPENDING_QUERY_RETURNED_NO_MONTHS");

  return {
    currentMonthSpend: Number(totals.current_month_spend),
    totalSpend: Number(totals.total_spend),
    asOf: totals.as_of,
    monthlySpending: spendingRows.map((row) => ({
      month: row.month_start,
      amount: Number(row.amount),
    })),
    subscriptions: subscriptionRows.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category,
      billingInterval: row.billing_interval,
      startedOn: row.started_on,
      subscribedDays: Number(row.subscribed_days),
      accentColor: row.accent_color,
      currentPrice: Number(row.current_price),
      currentPriceSince: row.current_price_since,
      currency: row.currency,
      pastPrices: row.past_prices.map((item): PriceHistoryItem => ({
        price: Number(item.price),
        currency: item.currency,
        effectiveFrom: item.effectiveFrom,
      })),
    })),
  };
}
