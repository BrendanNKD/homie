# Subtrack Technical Knowledge Map

> [!summary] Central engineering index
> Open `Subtrack Technical Architecture.canvas` for the visual graph. Every technical node links back here and to executable evidence.

## Product and architecture
- [[product/Product and Scope|Product and Scope]] — minimal read-only product contract and exclusions.
- [[architecture/System Architecture|System Architecture]] — browser, Next.js, PostgreSQL, Docker, Supabase, and Vercel boundaries.
- [[architecture/Technology Stack|Technology Stack]] — frameworks, database driver, test infrastructure, and operations tooling.
- [[architecture/Data Architecture|Data Architecture]] — schema, constraints, indexes, migrations, aggregates, and DBA ownership.

## Implementation and controls
- [[architecture/Components and Data Flow|Components and Data Flow]] — server-rendered query/data path and failure handling.
- [[architecture/UI and Design System|UI and Design System]] — the two-area information architecture, visual tokens, responsive behavior, and accessibility.
- [[architecture/Security and Privacy|Security and Privacy]] — server-only secret, read-only public surface, threat model, and future RLS trigger.

## Delivery and evidence
- [[quality/Quality and Testing|Quality and Testing]] — migration, query, browser, failure-state, and release evidence.
- [[operations/Deployment and Operations|Deployment and Operations]] — Compose, Supabase, Vercel, health, migration, rollback, and secret procedures.
- [[decisions/Architecture Decisions|Architecture Decisions]] — accepted decisions, alternatives, consequences, and future triggers.

## Source-of-truth hierarchy
1. Executable source, migrations, Compose file, and lockfile.
2. Accepted specifications and gate reports under `docs/`.
3. This vault as the navigable technical model.

## Current architecture at a glance
```mermaid
flowchart LR
  B[Anonymous browser] --> N[Next.js dynamic server route]
  N --> Q[Two bounded read queries]
  Q --> P[(PostgreSQL)]
  P -. local .-> C[Docker Compose PostgreSQL 17]
  P -. deployed .-> S[Supabase test project]
  N --> U[Spending graph + subscription cards]
  G[Git feature branch] --> V[Vercel build]
  V --> N
```

Last consolidated: 2026-07-30. Supabase schema/data and Vercel encrypted environment configuration are verified; replacement production deployment remains pending until explicitly recorded in [[operations/Deployment and Operations]].
