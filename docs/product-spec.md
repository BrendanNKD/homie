# Subtrack database-backed MVP specification

Version: 2.0 — 2026-07-30

## Problem and outcome
Personal subscriptions and price changes are difficult to understand over time. An anonymous demo visitor needs one minimal, read-only view of spending and subscription history backed by real PostgreSQL data.

## Scope
- **FR-1 Spending overview:** Show current-month spending, all-time recorded spending, and a six-month monthly-charge graph from database charge records.
- **FR-2 Subscription cards:** Show each active subscription’s name, start date, human-readable subscribed duration, current price and cadence, and past prices when present.
- **FR-3 Database source:** Read from PostgreSQL using `DATABASE_URL`; local Compose uses PostgreSQL and deployed Vercel uses the owner’s Supabase test project.
- **FR-4 Failure state:** If data is unavailable, show a clear service-unavailable state without exposing connection or query details.
- **FR-5 Responsive access:** Both product areas remain usable at 360px and desktop widths.
- **FR-6 Operations:** `docker compose up --build` starts the application and a health-checked PostgreSQL database on a Docker-capable host.
- **FR-7 DBA ownership:** A repository-local DBA agent owns schema, migrations, indexing, query review, integrity, seed strategy, backup/restore guidance, and Supabase migration evidence.

## Acceptance criteria
1. Dashboard values equal database aggregates: current calendar-month charges and all recorded charges.
2. The graph displays six ordered calendar months, including zero-spend months.
3. Every active subscription card displays start duration and latest effective price; older effective prices appear newest-first only when present.
4. No browser bundle, log, response, source file, or Vercel metadata exposes `DATABASE_URL`.
5. The schema applies cleanly to PostgreSQL and is idempotently seeded with fictional data.
6. Read queries are bounded, use appropriate indexes, and avoid per-card N+1 access.
7. Typecheck, lint, build, SQL validation/integration where available, E2E, production audit, and deployed smoke tests pass.

## Data assumptions
- USD only for seeded test data; schema retains a three-letter currency field.
- `subscription_charges` is the auditable source for monthly and all-time spending.
- `subscription_price_history` is the source for current and past prices.
- “Current price” is the latest effective price as of today.
- No login means all displayed test records are intentionally public and fictional.

## Exclusions
Create/edit/delete UI, authentication, reminders, renewals calendar, payment/bank integrations, analytics, user-specific tenancy, currency conversion, and real customer data.

## Credential boundary
The owner supplies Supabase connection details through an ignored local environment file or directly in Vercel—not through chat or committed files.
