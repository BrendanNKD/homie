BEGIN;

CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(80) NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 80),
  category varchar(40) NOT NULL CHECK (length(btrim(category)) BETWEEN 1 AND 40),
  billing_interval text NOT NULL CHECK (billing_interval IN ('monthly', 'annual')),
  started_on date NOT NULL,
  ended_on date,
  is_active boolean NOT NULL DEFAULT true,
  accent_color char(7) NOT NULL DEFAULT '#20211d' CHECK (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  display_order smallint NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ended_on IS NULL OR ended_on >= started_on),
  CHECK ((is_active AND ended_on IS NULL) OR NOT is_active)
);

CREATE TABLE IF NOT EXISTS subscription_price_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subscription_id uuid NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  price numeric(12, 2) NOT NULL CHECK (price > 0),
  currency char(3) NOT NULL DEFAULT 'USD' CHECK (currency ~ '^[A-Z]{3}$'),
  effective_from date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (subscription_id, effective_from)
);

CREATE TABLE IF NOT EXISTS subscription_charges (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  subscription_id uuid NOT NULL REFERENCES subscriptions(id) ON DELETE RESTRICT,
  amount numeric(12, 2) NOT NULL CHECK (amount > 0),
  currency char(3) NOT NULL DEFAULT 'USD' CHECK (currency ~ '^[A-Z]{3}$'),
  charged_on date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (subscription_id, charged_on)
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_active_order
  ON subscriptions (display_order, started_on, id)
  WHERE is_active;
CREATE INDEX IF NOT EXISTS idx_price_history_subscription_effective
  ON subscription_price_history (subscription_id, effective_from DESC);
CREATE INDEX IF NOT EXISTS idx_charges_charged_on
  ON subscription_charges (charged_on);
CREATE INDEX IF NOT EXISTS idx_charges_subscription_charged_on
  ON subscription_charges (subscription_id, charged_on DESC);

COMMIT;
