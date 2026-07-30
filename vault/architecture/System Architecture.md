# System Architecture

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[Technology Stack]], [[Data Architecture]], [[Components and Data Flow]], [[Security and Privacy]], [[../operations/Deployment and Operations]]

## Context
**Actor:** Anonymous demo visitor.
**System:** Public, read-only Subtrack web dashboard.
**External systems:** Supabase PostgreSQL for deployed test data and Vercel for the Next.js runtime. Local development uses Docker Compose PostgreSQL.

## Containers
1. **Next.js standalone server** — dynamic `/`, health endpoint, hardening headers, database boundary, and typed view model.
2. **Presentational React/CSS UI** — server-rendered spending overview and subscription cards with no mutation controls.
3. **PostgreSQL 17/Supabase PostgreSQL** — subscriptions, effective-dated prices, auditable charges, constraints, and indexes.
4. **Migration runner** — checksum-tracked application of ordered SQL files.
5. **Quality system** — PGlite PostgreSQL integration, Playwright production-runtime E2E, static gates, and manual browser review.

## Runtime flow
```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js server
  participant D as PostgreSQL/Supabase
  B->>N: GET /
  N->>D: spending aggregate query
  N->>D: bounded subscription/history query
  D-->>N: consistent transaction snapshot
  N-->>B: HTML + CSS + hardening headers
  alt database unavailable
    N-->>B: generic unavailable page
    B->>N: GET /api/health
    N-->>B: 503 unavailable
  end
```

## Quality attributes
- **Integrity:** decimal money, recorded-charge ledger, effective dates, checks, foreign keys, uniqueness.
- **Privacy:** fictional public test data only; no browser database credential.
- **Availability:** explicit failure state and health check; Supabase and pooled connection become runtime dependencies.
- **Performance:** two bounded reads, indexed access paths, one conservative connection per server instance.
- **Portability:** same SQL/data contract under Compose PostgreSQL and Supabase.

Canonical assessment: `docs/architecture.md`.
