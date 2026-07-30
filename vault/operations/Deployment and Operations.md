# Deployment and Operations

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../architecture/System Architecture]], [[../architecture/Technology Stack]], [[../architecture/Data Architecture]], [[../architecture/Security and Privacy]], [[../quality/Quality and Testing]]

## Topology
```mermaid
flowchart LR
  W[feature/supabase-dashboard worktree] --> G[GitHub feature branch]
  G --> V[Vercel Next.js standalone runtime]
  V --> DP[Supabase direct/session pool]
  DP --> DB[(Supabase PostgreSQL test project)]
  DC[Docker Compose app] --> LD[(Local PostgreSQL 17)]
  M[Ordered migrations] --> LD
  M --> DB
```

## Local operation
`docker compose up --build` builds the standalone image, waits for healthy PostgreSQL, initializes an empty named volume from `database/migrations`, serves on `127.0.0.1:3000`, and exposes DB locally on `127.0.0.1:5432`. The local password is development-only and must never be reused remotely.

## Supabase/Vercel procedure
1. Owner supplies the approved direct/session pool URL as `DIRECT_URL` through an ignored `.env.local`—not chat.
2. Run `npm run db:migrate` against `DIRECT_URL`; rerun to verify checksum skips.
3. Record remote table/count/query evidence without printing the URL.
4. Store that same approved value as encrypted Vercel `DATABASE_URL` for Production and Preview.
5. Deploy production, verify root 200, health 200, live aggregate/card values, headers, console, responsive layouts, and secret absence.

## Observability
`/api/health` performs `SELECT 1` and returns only `ok` or `unavailable`, never details. The root renders a generic unavailable page on database failure. Operational logs use a short error code only.

## Rollback and recovery
Application rollback promotes the previous Vercel deployment. Schema migrations use forward fixes; never edit an applied checksum. The current dataset is fictional/recreatable from migrations. A destructive table drop requires explicit owner approval. Real data would require Supabase backup and tested restore before release.

## Supabase evidence — 2026-07-30
Direct pool migration applied 2 files and checksum-skipped both on replay. TLS-required remote verification passed 4 subscriptions, 6 prices, 29 charges, 2 migration-ledger rows, six spending months, `$37.97` current month, `$587.73` total, 4 cards, and index-bearing plan nodes. Vercel Production and Preview store the direct pool URL as encrypted server-only `DATABASE_URL`.

## Production evidence — 2026-07-30T09:52:35Z
Vercel built the database-backed release and aliased it to `https://subtrack-fawn.vercel.app`. Root and `/api/health` returned 200. Automated desktop/mobile verification passed 4 cards, 6 bars, expected current/total values, required headers, no overflow, no console/page errors, and no database-secret markers. Manual desktop inspection found no clipping or broken styling.

## Current state
The simplified Supabase-backed dashboard is live and verified. Docker Compose runtime execution remains non-blocking operations evidence debt because this host has no Docker binary.
