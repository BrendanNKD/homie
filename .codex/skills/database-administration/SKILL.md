---
name: database-administration
description: Standard PostgreSQL and Supabase DBA workflow for schema, migrations, integrity, performance, security, and recovery.
---

# Database administration

Use this skill whenever a change affects PostgreSQL/Supabase schema, data, queries, connectivity, migration state, or recovery.

## Workflow
1. Read `AGENTS.md`, product requirements, architecture, security boundaries, existing migrations, and affected queries.
2. Model entities and effective dates explicitly. Use `numeric` for money, ISO currency, `date`/`timestamptz` deliberately, and server-generated identifiers.
3. Add primary keys, foreign keys, uniqueness, nullability, domain checks, and deletion behavior before seed/application work.
4. Author ordered migrations. Keep migration history immutable after application; prefer forward fixes. Make test seed data fictional and repeatable.
5. Review every query for bounded cardinality, N+1 behavior, stable ordering, index support, transaction scope, pooler compatibility, and injection safety.
6. Apply migrations to an isolated/test environment first. Run integrity tests, representative reads, migration replay/checksum checks, and `EXPLAIN (ANALYZE, BUFFERS)` when the target permits.
7. Verify TLS, server-only secrets, connection limits, least privilege, backups, restore procedure, and environment separation.
8. Record exact evidence and issue a `pass`, `conditional`, or `fail` DBA gate. Never claim remote migration or restore evidence that was not executed.

## Supabase defaults
- Vercel runtime: transaction-pooler `DATABASE_URL`, prepared statements disabled, conservative per-instance connection count.
- Migrations: owner-supplied direct or session-pooler `DIRECT_URL` with TLS.
- No service-role or database credential in browser code or `NEXT_PUBLIC_*` variables.
- Public no-login data must be fictional. Real user data requires authentication, ownership columns, RLS, authorization tests, and retention controls.

## Release blockers
Changed applied-migration checksum, destructive SQL without approval, missing constraints/indexes, unbounded reads, leaked secrets, remote schema drift, failed migration, absent recovery plan for durable data, or untested RLS/privileges where applicable.
