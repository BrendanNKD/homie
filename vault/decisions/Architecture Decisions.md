# Architecture Decisions

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../architecture/System Architecture]], [[../architecture/Technology Stack]], [[../architecture/Data Architecture]], [[../architecture/Security and Privacy]], [[../operations/Deployment and Operations]]

| ADR | Decision | Consequence / revisit trigger |
|---|---|---|
| ADR-001 | Next.js App Router with strict TypeScript and plain CSS | Minimal framework surface; revisit only for demonstrated product complexity. |
| ADR-002 | Exactly two read-only UI regions | Removes mutation/reminder/search complexity; revisit with approved product requirements. |
| ADR-003 | Server-only direct PostgreSQL protocol through postgres.js | One implementation works with local PostgreSQL and Supabase; browser never gets DB credentials. |
| ADR-004 | Supabase transaction pooler with `max: 1`, `prepare: false` | Fits Vercel serverless connections; revisit for long-running dedicated compute. |
| ADR-005 | Recorded charges are spend truth | Totals are auditable instead of inferred from cadence; ingestion is a future concern. |
| ADR-006 | Effective-dated price-history table | Current and past prices remain normalized and queryable. |
| ADR-007 | SQL migrations and a checksum ledger instead of an ORM | Three-table domain stays transparent and portable; revisit for broader write-heavy domain. |
| ADR-008 | Fictional shared data without login | Suitable only for a public demo; real data triggers authentication, tenancy, RLS, retention, and privacy redesign. |
| ADR-009 | Docker Compose locally, Supabase remotely | Preserves PostgreSQL parity while keeping production managed. |
| ADR-010 | PGlite for local QA only when Docker is absent | Executes PostgreSQL semantics but does not replace required Docker/Supabase release evidence. |

Canonical rationale: `docs/architecture.md`, `docs/database-review.md`, and Git history.
