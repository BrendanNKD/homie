# Deployment and Operations

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../architecture/System Architecture]], [[../architecture/Technology Stack]], [[../architecture/Data Architecture]], [[../architecture/Security and Privacy]], [[../quality/Quality and Testing]]

## Topology
```mermaid
flowchart LR
  W[feature/authenticated-subscriptions worktree] --> G[GitHub feature branch]
  G --> V[Vercel Next.js/Auth.js runtime]
  B[Owner browser] --> V
  V --> DP[Supabase direct/session pool TLS]
  DP --> DB[(Supabase PostgreSQL)]
  M[Checksum migrations] --> DB
  P[PGlite local QA] --> Q[Unit DB and browser gates]
```

## Secret procedure
1. Owner enters `AUTH_USERNAME` and one temporary `AUTH_PASSWORD` only in ignored `.env.local`.
2. `scripts/secure-auth-env.mjs` trims manual auth whitespace, bcrypt-hashes at cost 12, deletes plaintext, and ensures a random 48-byte session secret without printing values.
3. Upload `AUTH_USERNAME`, `AUTH_PASSWORD_HASH`, and `NEXTAUTH_SECRET` to Vercel Production as Sensitive; set canonical `NEXTAUTH_URL`.
4. Keep `DATABASE_URL` encrypted/server-only. Never migrate on normal application startup.

## Migration procedure
Run `npm run db:migrate` deliberately using the approved direct/session connection. Applied SQL is immutable. The runner canonicalizes checkout line endings before SHA-256 comparison, applies only new ordered files, and checksum-skips replay.

## Observability
`/api/health` performs `SELECT 1` and returns only `ok` or `unavailable`. Protected root access should redirect to `/login` without a session. Application/auth failures are generic and no credentials are logged.

## Rollback and recovery
Promote the previous Vercel deployment for application rollback. Migration 003 is forward-only and intentionally removes only known fictional IDs; do not recreate them in production. Preserve owner-entered data through Supabase backup/restore and forward fixes.

## Supabase evidence — 2026-07-30
All three migrations are recorded and checksum-skip on replay. Verification passes TLS-required client policy, zero subscriptions/prices/charges, three ledger rows, throttle table/index, six zero commitment months, zero totals/cards, and reviewed bounded query plans.

## Vercel configuration evidence — 2026-07-30
The linked `subtrack` project stores `AUTH_USERNAME`, `AUTH_PASSWORD_HASH`, and `NEXTAUTH_SECRET` as Sensitive Production variables; `NEXTAUTH_URL` is configured and `DATABASE_URL` remains encrypted. Plaintext `AUTH_PASSWORD` was removed locally after hashing.

## Production deployment evidence — 2026-07-30T12:04:00Z
Vercel built commit `2a7797dd6ddd981a63e8105a79944996db40f428` and aliased it to `https://subtrack-fawn.vercel.app`. Automated checks pass redirect/login/health/headers, generic invalid-login 401, signed-session authorization, empty state, create/effective-price update/remove, graph/projection refresh, logout, desktop/mobile layout, no unexpected browser errors, non-leakage, and targeted subscription/throttle cleanup.

## Current state
The authenticated manager is deployed and verified. Automated production checks pass, and the owner confirmed the configured username/password opens the production dashboard. Plaintext remains unavailable to tooling after bcrypt conversion.
