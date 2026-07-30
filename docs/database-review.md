# DBA review — authenticated Subtrack

Date: 2026-07-30
Reviewer role: `database_administrator`
Gate: **PASS — local, Supabase migration, integrity, and plan gates passed.**

## Reviewed
- Immutable migrations 001–003 and SHA-256 ledger behavior.
- Subscription, effective-price, charge, and login-throttle schema/constraints/indexes.
- Authenticated create/update/remove transactions and parameterized SQL.
- Derived recurring-commitment and bounded subscription/history reads.
- Supabase direct/session pool TLS policy, conservative connection settings, replay, and recovery.

## Findings
Migration 003 targets only known fictional UUIDs, cascades dependent data, and creates constrained HMAC throttle persistence with an `updated_at` cleanup index. A regression test proves unrelated subscriptions survive. Point-in-time prices use unique `(subscription_id, effective_from)` rows; same-date changes correct that point and later dates append history atomically. Removal intentionally deletes dependent history; ending preserves it.

The six-month query derives monthly-equivalent commitments from the price effective in each month. Current commitment is the current month; annual projection is current × 12. Subscription/history output is bounded and avoids N+1. Empty-state sequential scans are expected on a zero-row release dataset; reviewed plans retain indexed access nodes for relevant paths.

## Evidence
- Unit/domain 5/5 and PGlite database 9/9 passed.
- Migration cleanup exactness, unrelated-row preservation, constraints, historical effective prices, bounded reads, and indexes passed.
- Windows CRLF checkout hashes canonicalize to the immutable LF ledger; regression covers LF/CRLF/CR.
- Supabase replay skips migrations 001, 002, and 003 by matching checksum.
- Remote state: 0 subscriptions, 0 prices, 0 charges, 3 migration-ledger rows; throttle table/index present; six zero months, zero totals/cards.
- postgres.js requires TLS remotely, uses `max: 1`, and disables prepared statements for pool compatibility.
- Production QA create/update/remove completed and targeted cleanup verified zero release-test rows.

## Recovery and residual risk
Migration 003 is forward-only; do not recreate fictional rows in production. Application rollback promotes a prior Vercel deployment. Real owner data requires Supabase backup/restore operations. Permanent removal sacrifices application-level audit history and should be revisited if retention requirements emerge. A second user is blocked until ownership scoping and authorization redesign.
