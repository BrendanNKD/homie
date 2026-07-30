# Deployment and Operations

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../architecture/System Architecture]], [[../architecture/Technology Stack]], [[../architecture/Data Architecture]], [[../architecture/Security and Privacy]], [[../quality/Quality and Testing]]

## Topology
```mermaid
flowchart LR
  W[feature/supabase-dashboard worktree] --> G[GitHub feature branch]
  G --> V[Vercel Next.js standalone runtime]
  V --> TP[Supabase transaction pooler]
  TP --> DB[(Supabase PostgreSQL test project)]
  DC[Docker Compose app] --> LD[(Local PostgreSQL 17)]
  M[Ordered migrations] --> LD
  M --> DB
```

## Local operation
`docker compose up --build` builds the standalone image, waits for healthy PostgreSQL, initializes an empty named volume from `database/migrations`, serves on `127.0.0.1:3000`, and exposes DB locally on `127.0.0.1:5432`. The local password is development-only and must never be reused remotely.

## Supabase/Vercel procedure
1. Owner supplies `DIRECT_URL` and transaction-pooler `DATABASE_URL` through an ignored `.env.local` or Vercel—not chat.
2. Run `npm run db:migrate` against `DIRECT_URL`; rerun to verify checksum skips.
3. Record remote table/count/query evidence without printing the URL.
4. Configure Vercel `DATABASE_URL` for production/preview/development as approved.
5. Deploy production, verify root 200, health 200, live aggregate/card values, headers, console, and secret absence.

## Observability
`/api/health` performs `SELECT 1` and returns only `ok` or `unavailable`, never details. The root renders a generic unavailable page on database failure. Operational logs use a short error code only.

## Rollback and recovery
Application rollback promotes the previous Vercel deployment. Schema migrations use forward fixes; never edit an applied checksum. The current dataset is fictional/recreatable from migrations. A destructive table drop requires explicit owner approval. Real data would require Supabase backup and tested restore before release.

## Supabase evidence — 2026-07-30
Direct pool migration applied 2 files and checksum-skipped both on replay. TLS-required remote verification passed 4 subscriptions, 6 prices, 29 charges, 2 migration-ledger rows, six spending months, `$37.97` current month, `$587.73` total, 4 cards, and index-bearing plan nodes. Vercel Production and Preview store the direct pool URL as encrypted server-only `DATABASE_URL`.

## Current state
Local implementation, Supabase integration, and predeployment gates pass. The existing public production alias still serves the earlier frontend-only version until the feature branch is pushed and the replacement deployment is completed and verified.
