# Task 04 — Authenticated subscription management and Engineering workflow

## Owner request
Add login and subscription management, remove dummy data, derive the graph from persisted data, use one configured account with Auth.js rather than a customer authentication server, and establish a collaborative feature/bug workflow. BA and PM define acceptance/tests; CTO/architect approves architecture; designer precedes implementation; tests are Red first; code/security/QA loop until clean; DBA is the final Engineering gate; workflow must improve from observed failures.

Credentials were supplied during execution and are intentionally `[REDACTED]` here.

## Product outcome
- Auth.js Credentials login and JWT sessions.
- Unauthenticated redirect to `/login`.
- Authenticated create, metadata edit, effective-price update, end, permanent remove, and logout.
- Database-backed HMAC login throttling.
- Honest empty state with no fictional fallback arrays.
- Six-month graph/current commitment/annual projection derived from effective-dated prices.
- Server-session authorization on reads and every mutation.
- Bounded Zod validation and transactional parameterized SQL.

## Data outcome
Migration 003 precisely deletes known fictional IDs and creates throttle persistence/indexes. It is remotely applied and immutable. A regression proves unrelated rows survive cleanup.

## Team/workflow outcome
Added repository roles and skills for BA, PM, architecture, design, implementation, code review, security, QA, DBA, and workflow stewardship under `.codex/`.

Workflow 1.1 requires:
- physical immutable-schema inspection;
- acceptance/test traceability;
- Red tests before feature/fix code;
- iterative review repair;
- final DBA verification;
- release evidence and retrospective updates.

## Defects found and repaired
- Stale effective-date schema assumption.
- Nonexistent/future calendar-date validation gaps.
- retained test-process ports.
- Windows CRLF migration checksum drift.
- tracked-looking dummy bcrypt hash.
- accessibility error relationships.
- secret scanner rejection of credentialed local test URLs.

## Evidence
- `docs/intake-authenticated-management.md`
- `docs/product-spec-authenticated-management.md`
- `docs/architecture-authenticated-management.md`
- `docs/design-authenticated-management.md`
- `docs/test-plan-authenticated-management.md`
- `docs/code-review-authenticated-management.md`
- `docs/security-authenticated-management.md`
- `docs/qa-authenticated-management.md`
- `docs/engineering-workflow.md`
- `docs/workflow-retrospectives.md`

## Status
Completed, deployed, and independently verified.
