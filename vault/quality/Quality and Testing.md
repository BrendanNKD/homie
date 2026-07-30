# Quality and Testing

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../product/Product and Scope]], [[../architecture/Data Architecture]], [[../architecture/UI and Design System]], [[../architecture/Security and Privacy]], [[../operations/Deployment and Operations]]

## Gate sequence
Architecture/security/design → DBA schema/query review → implementation → PostgreSQL integration → production-runtime browser QA → tech-lead/security/release review → Supabase migration → Vercel smoke verification.

## Current local evidence — 2026-07-30
- TypeScript and ESLint: passed.
- Next.js standalone production build: passed; `/` and `/api/health` are dynamic.
- PGlite PostgreSQL integration: 5 passed (migration replay, constraints, aggregates, current/history query, indexes).
- Migration runner: first run applied 2; second run checksum-skipped 2.
- Playwright production runtime: 7 passed, 1 intentional desktop skip using one worker due the PGlite socket shim’s test-only concurrency limit.
- Manual desktop review: 4 cards, 6 bars, no controls, no overflow, zero console errors.
- Database-unavailable behavior: root generic state 200, health 503, no `DATABASE_URL` disclosure.
- Dockerfile lint and Compose YAML parse: passed. Docker execution unavailable because this host has no Docker binary.
- Production dependency audit: zero vulnerabilities.
- Supabase direct-pool migration: 2 applied, then 2 checksum-skipped.
- Supabase remote DBA verification: TLS-required connection, expected counts/aggregates/cards, and index-bearing plan nodes passed.
- Supabase-backed standalone Playwright rerun: 7 passed, 1 intentional desktop skip.

## Defect loop
- `DB-001`: unnecessary pgcrypto extension blocked embedded PostgreSQL → removed; modern PostgreSQL core UUID function retained; DB tests passed.
- `UI-001`: JSX inside fetch try/catch violated React lint → separated data load and rendering; lint passed.
- `QA-001`: development React CSP eval warnings → E2E moved to standalone production runtime.
- `QA-002`: POSIX environment assignment failed under Windows Playwright → added cross-env.
- `QA-003`: parallel E2E saturated PGlite socket shim → serialized this test environment; complete suite passed. Application pooling was not weakened.

Remote Supabase/Vercel evidence is still required for final release.
