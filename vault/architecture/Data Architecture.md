# Data Architecture

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[System Architecture]], [[Components and Data Flow]], [[Security and Privacy]], [[../operations/Deployment and Operations]], [[../quality/Quality and Testing]]

## Ownership
The repository-local `database_administrator` agent and `.codex/skills/database-administration/SKILL.md` define the standard DBA gate. `database/migrations` is authoritative.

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
```

## Semantics
- Charges—not inferred cadence—are the auditable source for current-month, six-month, and all-time spend.
- Latest effective price on/before today is current; older effective rows become price history.
- Money uses `numeric(12,2)` and three-letter currency checks.
- The public MVP reads active rows only and limits cards to 24 with stable ordering.

## Integrity and access paths
Primary/foreign keys, positive money checks, valid cadence/currency/color/date checks, unique subscription/date pairs, and active/end-date consistency protect writes. Partial active-order, effective-price, charge-date, and subscription-charge indexes support current reads.

## Migration behavior
`001_schema.sql` creates constraints/indexes; `002_seed_test_data.sql` idempotently upserts fictional data. `scripts/migrate.mjs` records filename/checksum and refuses changed applied migrations. Docker initializes an empty volume from the same ordered files.

## Recovery
For the current fictional test dataset, restore is migration replay plus seed. Before real or owner-entered data, require scheduled Supabase backups, tested restore, retention, tenant ownership, and RLS.
