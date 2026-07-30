# Subtrack engineering guide

Subtrack is a single-account authenticated subscription manager backed by PostgreSQL locally and Supabase in deployed environments.

## Governing workflow
- Read `docs/engineering-workflow.md` before work. Feature sequence: BA → PM/test intent → CTO/architect → designer → Red tests → implementation → iterative code/security/QA loop → DBA → release approval → retrospective.
- Bug fixes require reproduction and a failing regression test before the smallest fix. No “small fix” bypasses review.
- Work only in the assigned isolated worktree. Preserve protected branches and owner approval gates.

## Stack and boundaries
- Next.js App Router, strict TypeScript, React, plain CSS, NextAuth/Auth.js Credentials, Zod, bcrypt, and server-only postgres.js.
- One configured account only. No signup, reset, customer auth server, browser DB client, or multi-user assumption.
- `DATABASE_URL`, `DIRECT_URL`, `AUTH_PASSWORD_HASH`, and `NEXTAUTH_SECRET` are server-only. Never print, commit, screenshot, trace, or expose credentials/hash/session secrets.
- Every protected read and mutation must verify the server session. Client state/hidden fields are never authorization.

## Product/data rules
- Authenticated owner can create, edit, and remove subscriptions and effective-dated prices.
- No dummy fallback or seed UI data. Migration cleanup targets only known fictional IDs.
- Graph derives six monthly-equivalent recurring commitments from effective-dated prices; monthly contributes full price and annual contributes price/12.
- Use numeric money, ISO currency, date/timestamptz deliberately, transactions, parameterized SQL, constraints, stable ordering, and bounded queries.
- Applied migrations are immutable; forward-fix drift. Destructive remote SQL requires explicit owner approval.

## Quality/security
- Keep login/forms/dialogs semantic, labeled, keyboard accessible, responsive, focus-visible, and reduced-motion aware.
- Generic auth/database errors; no username/password enumeration or raw DB errors.
- Required gates: Red evidence, targeted tests, typecheck, lint, DB integration/migration replay, build, E2E, accessibility/responsive checks, dependency audit, staged secret scan, independent code/security/QA reviews, DBA plans/integrity, and release readiness.
- Only fictional/non-sensitive data may be used in automated artifacts. Production mutations require explicit approval and cleanup.
