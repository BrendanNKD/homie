export const SPENDING_QUERY = `
WITH months AS (
  SELECT generate_series(
    date_trunc('month', CURRENT_DATE) - interval '5 months',
    date_trunc('month', CURRENT_DATE),
    interval '1 month'
  )::date AS month_start
), monthly_commitments AS (
  SELECT
    months.month_start,
    COALESCE(SUM(
      CASE subscriptions.billing_interval
        WHEN 'monthly' THEN effective_price.price
        WHEN 'annual' THEN effective_price.price / 12
      END
    ), 0)::numeric AS amount
  FROM months
  LEFT JOIN subscriptions
    ON subscriptions.started_on < (months.month_start + interval '1 month')::date
   AND (subscriptions.ended_on IS NULL OR subscriptions.ended_on >= months.month_start)
  LEFT JOIN LATERAL (
    SELECT price_history.price
    FROM subscription_price_history AS price_history
    WHERE price_history.subscription_id = subscriptions.id
      AND price_history.effective_from < (months.month_start + interval '1 month')::date
    ORDER BY price_history.effective_from DESC, price_history.id DESC
    LIMIT 1
  ) AS effective_price ON subscriptions.id IS NOT NULL
  GROUP BY months.month_start
), totals AS (
  SELECT amount AS current_month_spend, amount * 12 AS annual_commitment
  FROM monthly_commitments
  ORDER BY month_start DESC
  LIMIT 1
)
SELECT
  monthly_commitments.month_start::text,
  ROUND(monthly_commitments.amount, 2)::text AS amount,
  ROUND(totals.current_month_spend, 2)::text AS current_month_spend,
  ROUND(totals.annual_commitment, 2)::text AS total_spend,
  CURRENT_DATE::text AS as_of
FROM monthly_commitments
CROSS JOIN totals
ORDER BY monthly_commitments.month_start;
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
