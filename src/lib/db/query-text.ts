export const SPENDING_QUERY = `
WITH months AS (
  SELECT generate_series(
    date_trunc('month', CURRENT_DATE) - interval '5 months',
    date_trunc('month', CURRENT_DATE),
    interval '1 month'
  )::date AS month_start
), monthly_charges AS (
  SELECT date_trunc('month', charged_on)::date AS month_start, SUM(amount) AS amount
  FROM subscription_charges
  WHERE charged_on >= date_trunc('month', CURRENT_DATE) - interval '5 months'
    AND charged_on < date_trunc('month', CURRENT_DATE) + interval '1 month'
  GROUP BY 1
), totals AS (
  SELECT
    COALESCE(SUM(amount) FILTER (
      WHERE charged_on >= date_trunc('month', CURRENT_DATE)
        AND charged_on < date_trunc('month', CURRENT_DATE) + interval '1 month'
    ), 0) AS current_month_spend,
    COALESCE(SUM(amount), 0) AS total_spend
  FROM subscription_charges
)
SELECT
  months.month_start::text,
  COALESCE(monthly_charges.amount, 0)::text AS amount,
  totals.current_month_spend::text,
  totals.total_spend::text,
  CURRENT_DATE::text AS as_of
FROM months
LEFT JOIN monthly_charges USING (month_start)
CROSS JOIN totals
ORDER BY months.month_start;
`;

export const SUBSCRIPTIONS_QUERY = `
WITH latest_price AS (
  SELECT DISTINCT ON (subscription_id)
    id, subscription_id, price, currency, effective_from
  FROM subscription_price_history
  WHERE effective_from <= CURRENT_DATE
  ORDER BY subscription_id, effective_from DESC, id DESC
)
SELECT
  subscriptions.id::text,
  subscriptions.name,
  subscriptions.category,
  subscriptions.billing_interval,
  subscriptions.started_on::text,
  (CURRENT_DATE - subscriptions.started_on)::integer AS subscribed_days,
  subscriptions.accent_color,
  latest_price.price::text AS current_price,
  latest_price.currency,
  latest_price.effective_from::text AS current_price_since,
  COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'price', price_history.price::text,
        'currency', price_history.currency,
        'effectiveFrom', price_history.effective_from::text
      ) ORDER BY price_history.effective_from DESC
    ) FILTER (WHERE price_history.id IS NOT NULL),
    '[]'::jsonb
  ) AS past_prices
FROM subscriptions
JOIN latest_price ON latest_price.subscription_id = subscriptions.id
LEFT JOIN subscription_price_history AS price_history
  ON price_history.subscription_id = subscriptions.id
 AND price_history.effective_from < latest_price.effective_from
WHERE subscriptions.is_active
GROUP BY subscriptions.id, latest_price.id, latest_price.price,
  latest_price.currency, latest_price.effective_from
ORDER BY subscriptions.display_order, subscriptions.started_on, subscriptions.id
LIMIT 24;
`;
