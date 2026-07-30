export type MonthlySpend = {
  month: string;
  amount: number;
};

export type PriceHistoryItem = {
  price: number;
  currency: string;
  effectiveFrom: string;
};

export type SubscriptionSummary = {
  id: string;
  name: string;
  category: string;
  billingInterval: "monthly" | "annual";
  startedOn: string;
  subscribedDays: number;
  accentColor: string;
  currentPrice: number;
  currentPriceSince: string;
  currency: string;
  pastPrices: PriceHistoryItem[];
};

export type DashboardData = {
  currentMonthSpend: number;
  totalSpend: number;
  monthlySpending: MonthlySpend[];
  subscriptions: SubscriptionSummary[];
  asOf: string;
};
