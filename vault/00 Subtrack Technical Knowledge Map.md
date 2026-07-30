# Subtrack Technical Knowledge Map

> [!summary] Central engineering index
> Open `Subtrack Technical Architecture.canvas` for the visual graph. Every technical node links back here and to executable evidence.

## Product and architecture
- [[product/Product and Scope|Product and Scope]] — authenticated single-owner outcomes and exclusions.
- [[architecture/System Architecture|System Architecture]] — browser, Auth.js/Next.js, PostgreSQL, Supabase, and Vercel boundaries.
- [[architecture/Technology Stack|Technology Stack]] — framework, auth, validation, database, test, and operations tooling.
- [[architecture/Data Architecture|Data Architecture]] — subscriptions, effective prices, throttle state, constraints, migrations, and DBA ownership.

## Implementation and controls
- [[architecture/Components and Data Flow|Components and Data Flow]] — session-protected reads, validated server actions, and failure handling.
- [[architecture/UI and Design System|UI and Design System]] — login, empty/management states, responsive behavior, and accessibility.
- [[architecture/Security and Privacy|Security and Privacy]] — credentials/JWT, authorization, throttling, secret boundaries, and future ownership trigger.

## Delivery and evidence
- [[quality/Quality and Testing|Quality and Testing]] — BA/PM test intent, TDD, review loop, database/browser gates, and defects.
- [[operations/Deployment and Operations|Deployment and Operations]] — Supabase/Vercel, secret conversion, migration, health, rollback, and evidence.
- [[decisions/Architecture Decisions|Architecture Decisions]] — accepted decisions, consequences, and revisit triggers.

## Source-of-truth hierarchy
1. Executable source, migrations, configuration, and lockfile.
2. Accepted specifications, ADRs, and gate reports under `docs/`.
3. This vault as the navigable technical model.

## Current architecture at a glance
```mermaid
flowchart LR
  B[Owner browser] --> N[Next.js + Auth.js]
  N --> A{JWT session}
  A -->|invalid| L[/login + DB throttle]
  A -->|valid| R[Dashboard reads + server actions]
  R --> P[(Supabase PostgreSQL)]
  P --> U[Derived graph + subscription manager]
  W[BA/PM → architecture → design → TDD] --> G[Code/security/QA → DBA]
  G --> V[Vercel release]
```

Last consolidated: 2026-07-30. Supabase migration, Vercel secrets, production deployment, automated authenticated CRUD verification, and owner-confirmed credential login are recorded in [[operations/Deployment and Operations]].
