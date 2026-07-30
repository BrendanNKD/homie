# Workflow retrospectives

Use this log only for evidence-based workflow improvements. Do not store task status or secrets.

## Template
- Date/change:
- Evidence and impact:
- Root cause:
- Proposed workflow/agent/skill change:
- Owner and approval:
- Verification on next task:
- Outcome/rollback:

## 2026-07-30 — Authenticated management workflow 1.1
- Date/change: upgraded workflow from 1.0 to 1.1 during the first application.
- Evidence and impact: mutation code initially targeted an `effective_to` column described in stale handoff wording, while applied migration 001 uses unique effective-date points. Local E2E returned SQLSTATE 42703 and rolled back safely. A diagnostic PGlite child briefly retained its test port. The remote DBA gate later blocked safely because a Windows CRLF checkout produced different raw-byte checksums from immutable LF Git blobs.
- Root cause: architecture reviewed intended semantics but did not reconcile each mutation column with immutable migrations; diagnostic shutdown was not verified.
- Proposed workflow/agent/skill change: architecture gate now requires column/constraint/index inspection of applied migrations. Migration runners canonicalize checkout line endings before checksumming and have LF/CRLF/CR regression coverage. Bounded QA harnesses verify test ports are released; generated reports remain lint-ignored.
- Owner and approval: Engineering CTO applied this non-gate-weakening improvement; owner can revise it in repository review.
- Verification on next task: architecture evidence must cite migration columns/constraints before mutation design.
- Outcome/rollback: current implementation uses `(subscription_id, effective_from)` append-or-correct upsert; canonical migration checksums match immutable Git blobs across operating systems; Supabase replay skips all three checksummed migrations and all remote integrity checks pass. Unit 5/5, database 9/9, and prior browser 9 pass/3 project skips. Roll back only if measured overhead exceeds defect prevention.
