# Security and Privacy

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[System Architecture]], [[Data Architecture]], [[Components and Data Flow]], [[../quality/Quality and Testing]], [[../operations/Deployment and Operations]]

## Assets and boundaries
Protect the server-only database credential, fictional test-data integrity, migration provenance, deployment availability, and visitor privacy. Boundary: browser → Vercel Next.js → pooled PostgreSQL/Supabase.

## Controls
- `DATABASE_URL` is server-only, ignored locally, encrypted in Vercel, and never named `NEXT_PUBLIC_*`.
- No browser database SDK, public mutation route, or visitor-derived SQL parameter exists.
- Static SQL runs inside a read transaction; cards are bounded to 24 and stably ordered.
- Runtime pool uses `max: 1`, prepared statements disabled, and finite connect/idle/lifetime limits.
- PostgreSQL constraints, foreign keys, uniqueness, and indexes protect integrity.
- Generic UI/health responses omit connection details and raw database errors.
- CSP, frame denial, MIME-sniff denial, restricted permissions/referrers, HTTPS, and HSTS remain release controls.

## Supabase posture
Vercel uses the owner-approved direct/session pool URL with TLS for runtime and deliberate migrations. A transaction pooler is an optional future topology only if explicitly selected. Because there is no login, only fictional public test data is allowed. Authentication, ownership columns, least-privilege runtime role, RLS, retention, and authorization tests are blockers before real personal data.

## Verification state
Local static, PostgreSQL integration, failure-state, browser, and production-dependency checks pass. Supabase migrations applied and checksum-replayed successfully through a TLS-required direct/session pool connection; remote counts, aggregates, cards, and query plans passed. Vercel stores the same owner-approved value as encrypted server-only `DATABASE_URL` for Production and Preview. Live root/health, headers, expected data, desktop/mobile layouts, console, and secret-absence checks passed.

Canonical reports: `docs/security.md`, `docs/database-review.md`, and `docs/release-gate.md`.
