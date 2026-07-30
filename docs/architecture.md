# Database-backed solution architecture

## Decision
Use Next.js server rendering with the lightweight `postgres` driver. The server reads PostgreSQL through `DATABASE_URL`; local Compose points to its `db` service and Vercel points to the owner-approved Supabase direct/session pool endpoint. The browser receives typed display data, never credentials or a direct database client.

## Runtime components
1. `src/app/page.tsx` — dynamic server route and explicit unavailable state.
2. `src/lib/db/client.ts` — server-only, lazy pooled connection with `max: 1`, TLS required remotely, and prepared statements disabled for pooled-endpoint compatibility.
3. `src/lib/db/queries.ts` — bounded aggregate and subscription-history queries.
4. `src/components/subscription-dashboard.tsx` — two-area presentational UI.
5. `database/migrations/*.sql` — authoritative schema and seed data.
6. `compose.yaml` and `Dockerfile` — local app/PostgreSQL topology.

## Data flow
```mermaid
flowchart LR
  B[Browser] --> N[Next.js server route]
  N --> Q[Bounded read queries]
  Q --> P[(PostgreSQL)]
  P -. local .-> D[Docker Compose db]
  P -. deployed .-> S[Supabase test project]
  N --> V[Typed view model]
  V --> B
```

## Schema
- `subscriptions`: identity, display metadata, cadence, start/end dates, active status.
- `subscription_price_history`: effective-dated decimal prices and currency; unique per subscription/date.
- `subscription_charges`: recorded billed amounts and dates; unique per subscription/date.

## Query strategy
One aggregate query emits six months plus current/all-time totals. One bounded query emits active subscriptions and JSON-aggregated price history. Indexes support active ordering, effective-price lookup, and month/foreign-key charge scans.

## Failure and rollback
Database connection/query failure is caught at the server boundary and renders a generic unavailable panel. Migrations are additive create/seed operations; rollback for this test-data MVP is dropping the three app tables in reverse dependency order after explicit DBA approval.

## Alternatives rejected
- Browser Supabase client: duplicates local plain-Postgres behavior poorly and exposes a public data API.
- ORM: unnecessary abstraction for three stable tables and two reviewed SQL reads.
- Derived spend from price cadence: less auditable than explicit charge records.
