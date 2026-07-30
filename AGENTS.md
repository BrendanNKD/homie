# Subtrack engineering guide

Subtrack is a no-login, read-only personal subscription dashboard backed by PostgreSQL locally and Supabase PostgreSQL in deployed environments.

## Stack and boundaries
- Next.js App Router, strict TypeScript, React, plain CSS, and server-only PostgreSQL access.
- Production uses a pooled Supabase `DATABASE_URL`; local development uses Docker Compose with PostgreSQL.
- The UI exposes exactly two product areas: spending overview and subscription information cards.
- Subscription, price-history, and charge records are maintained through migrations/SQL for this MVP; do not add public write endpoints or browser database credentials.

## Database rules
- Migrations must be additive, idempotent where practical, transactional, and safe for PostgreSQL/Supabase.
- Use decimal/numeric values for money, ISO currency codes, date types for billing dates, foreign keys, checks, and supporting indexes.
- Bound all reads, avoid N+1 queries, and keep secrets server-only. Never commit or print connection strings.
- `database/migrations` is authoritative; seed data is fictional and repeatable.

## Engineering rules
- Keep components semantic, keyboard accessible, responsive, and reduced-motion aware.
- Treat database failures explicitly; never silently substitute fictional fallback data in production.
- Run `npm run typecheck`, `npm run lint`, `npm run build`, database checks, and E2E tests before handoff.
