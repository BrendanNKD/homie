# Data Architecture

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[System Architecture]], [[Components and Data Flow]], [[Security and Privacy]], [[../operations/Deployment and Operations]], [[../quality/Quality and Testing]]

## Ownership
The repository-local DBA agent/skill owns the final database gate after code, security, and QA. `database/migrations` is authoritative and applied files are immutable.

## Entity model
```mermaid
erDiagram
  subscriptions ||--o{ subscription_price_history : has
  subscriptions ||--o{ subscription_charges : records
  subscriptions {
    uuid id PK
    varchar name
    varchar category
    text billing_interval
    date started_on
    date ended_on
    boolean is_active
    char accent_color
    smallint display_order
  }
  subscription_price_history {
    bigint id PK
    uuid subscription_id FK
    numeric price
    char currency
    date effective_from
  }
  subscription_charges {
    bigint id PK
    uuid subscription_id FK
    numeric amount
    char currency
    date charged_on
  }
  auth_login_throttles {
    char identifier_hash PK
    integer failure_count
    timestamptz window_started_at
    timestamptz blocked_until
    timestamptz updated_at
  }
```

## Semantics
- Six graph months derive monthly-equivalent recurring commitments from the price effective in each month: monthly cadence contributes full price and annual cadence contributes price/12.
- Current commitment is the current graph month; annual projection is current monthly commitment × 12.
- Latest effective price on/before today is current; prior effective points remain history.
- Price changes append/correct `(subscription_id, effective_from)` atomically rather than overwriting history.
- Owner-requested removal cascades dependent prices and charges; ending preserves history.
- Money remains `numeric(12,2)` with explicit three-letter currency.

## Integrity and access paths
Primary/foreign keys, positive money, cadence/currency/color/date checks, unique subscription/effective-date pairs, active/end-date consistency, bounded reads, and indexes protect behavior. Throttle rows store HMAC identifiers only and have a cleanup index.

## Migration behavior
- `001_schema.sql` — base schema, constraints, and indexes.
- `002_seed_test_data.sql` — immutable fictional seed history.
- `003_authenticated_management.sql` — targeted fictional-row cleanup and throttle persistence.
- `scripts/migrate.mjs` canonicalizes LF/CRLF/CR before SHA-256 checksum comparison, records filename/checksum, and refuses altered applied migrations.

## Recovery
Application rollback can promote a previous deployment, but migration 003 is forward-only. Real owner-entered data requires Supabase backup/restore operations and deliberate recovery rather than seed replay. A second user is blocked until ownership scoping and authorization redesign exist.
