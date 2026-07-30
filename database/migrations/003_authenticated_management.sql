BEGIN;

CREATE TABLE IF NOT EXISTS auth_login_throttles (
  identifier_hash char(64) PRIMARY KEY CHECK (identifier_hash ~ '^[0-9a-f]{64}$'),
  failure_count smallint NOT NULL DEFAULT 0 CHECK (failure_count BETWEEN 0 AND 100),
  window_started_at timestamptz NOT NULL DEFAULT now(),
  blocked_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (blocked_until IS NULL OR blocked_until >= window_started_at)
);

CREATE INDEX IF NOT EXISTS idx_auth_login_throttles_updated_at
  ON auth_login_throttles (updated_at);
CREATE INDEX IF NOT EXISTS idx_auth_login_throttles_blocked
  ON auth_login_throttles (blocked_until)
  WHERE blocked_until IS NOT NULL;

-- Remove only the deterministic fictional dataset approved by the owner.
DELETE FROM subscription_charges
WHERE subscription_id IN (
  '10000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000002',
  '10000000-0000-4000-8000-000000000003',
  '10000000-0000-4000-8000-000000000004'
);
DELETE FROM subscription_price_history
WHERE subscription_id IN (
  '10000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000002',
  '10000000-0000-4000-8000-000000000003',
  '10000000-0000-4000-8000-000000000004'
);
DELETE FROM subscriptions
WHERE id IN (
  '10000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000002',
  '10000000-0000-4000-8000-000000000003',
  '10000000-0000-4000-8000-000000000004'
);

COMMIT;
