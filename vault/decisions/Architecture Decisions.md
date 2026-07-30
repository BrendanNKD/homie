# Architecture Decisions

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../architecture/System Architecture]], [[../architecture/Technology Stack]], [[../architecture/Data Architecture]], [[../architecture/Security and Privacy]], [[../operations/Deployment and Operations]]

| ADR | Decision | Consequence / revisit trigger |
|---|---|---|
| ADR-001 | Next.js App Router, strict TypeScript, React, and plain CSS | Minimal application surface; retain server-first boundaries. |
| ADR-002 | PostgreSQL through server-only postgres.js | Local/Supabase parity; browser never receives database credentials. |
| ADR-003 | Supabase direct/session pool with `max: 1`, `prepare: false`, TLS required | Fits deliberate migrations and Vercel runtime; revisit for dedicated compute or different pool topology. |
| ADR-004 | Effective-date points with unique subscription/date pairs | Current and historical prices remain queryable; updates append/correct atomically. |
| ADR-005 | Immutable SQL migrations and SHA-256 ledger | Cross-platform canonicalization prevents CRLF drift; applied migrations are never edited. |
| ADR-006 | PGlite for executable local DB/E2E when Docker is absent | PostgreSQL-compatible evidence; Supabase remains the remote DBA gate. |
| ADR-007 | Forward migration 003 targets only known fictional IDs | Removes dummy data while preserving unrelated rows; no rollback seed in production. |
| ADR-008 | Auth.js Credentials, one environment-configured account, bcrypt, JWT | Temporary private phase; second account requires ownership/auth redesign. |
| ADR-009 | Graph and projections derive from effective recurring commitments | Empty data means zero; monthly contributes price and annual contributes price/12. |
| ADR-010 | Database-backed HMAC login throttling | Survives serverless instances without retaining raw identifiers. |
| ADR-011 | Server actions with session verification and Zod validation | Mutation permission never comes from browser identity fields. |
| ADR-012 | Evidence-gated collaborative workflow | BA/PM test intent, architecture/design, TDD, review loop, DBA, release, and retrospective cannot be silently bypassed. |

Canonical rationale: `docs/adr/ADR-008-authjs-single-account.md`, `docs/adr/ADR-009-derived-recurring-spend.md`, and `docs/engineering-workflow.md`.
