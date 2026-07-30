# DBA review — database-backed Subtrack MVP

Date: 2026-07-30
Reviewer role: `database_administrator`
Gate: **Pass — local and Supabase schema/query gates passed.**

## Reviewed
- `database/migrations/001_schema.sql`
- `database/migrations/002_seed_test_data.sql`
- `scripts/migrate.mjs`
- `src/lib/db/client.ts`, `query-text.ts`, `queries.ts`, and `types.ts`
- `compose.yaml`, `.env.example`, Supabase/Vercel design, and database tests

## Findings
No local blocker remains. Three normalized tables separate subscription identity, effective-dated prices, and auditable charges. Money is `numeric(12,2)`; currency, cadence, positive values, dates, activity/end state, uniqueness, and referential integrity are constrained. Four supporting indexes cover active stable ordering, latest-price lookup, charge-month scans, and subscription charge history.

Reads execute in one read-only transaction. The spending query emits six ordered months including zeros plus current/all-time totals. The subscription query uses one bounded aggregate read (`LIMIT 24`) with latest and prior prices and no N+1 access. SQL is static and receives no visitor input.

The migration runner records SHA-256 checksums and blocks changed applied files. First local socket-backed PostgreSQL run applied 2 migrations; the second skipped both by matching checksum. Raw Docker initialization uses the same ordered transaction-wrapped migrations.

## Evidence
- PGlite PostgreSQL suite: 5/5 passed.
- Idempotent seed counts: 4 subscriptions, 6 price rows, 29 charges.
- July 2026 charge aggregate: `$37.97`; all recorded charges: `$587.73`.
- Invalid negative price, invalid cadence, and duplicate effective-date writes were rejected.
- Expected index catalog entries were present.

## Supabase evidence
Applied both migrations to the owner’s Supabase test project through the direct pool connection with TLS required; a second run checksum-skipped both. Remote verification passed: 4 subscriptions, 6 price rows, 29 charges, 2 migration-ledger rows, 6 spending months, `$37.97` current-month spend, `$587.73` total spend, and 4 cards. Safe `EXPLAIN (FORMAT JSON)` summaries included bitmap/index scans for spending and index scans/limit for subscription history.

Vercel runtime uses the same direct pool secret as encrypted server-only `DATABASE_URL` for Production and Preview, per owner instruction. No connection value was printed or committed.

## Recovery
The current dataset is fictional and can be rebuilt from migrations. Use forward-fix migrations. A destructive rollback requires explicit owner approval. Real data requires configured backups and tested restore before scope expansion.
