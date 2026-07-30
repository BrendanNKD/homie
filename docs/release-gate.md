# Release readiness — authenticated Subtrack

Date: 2026-07-30
Evidence time: 2026-07-30T12:04:00Z
Decision: **PASS — deployed and independently verified.**

## Version and deployment
Implementation commit `2a7797dd6ddd981a63e8105a79944996db40f428` is pushed on `feature/authenticated-subscriptions`. Vercel built Next.js 16.2.12 and aliased Production to `https://subtrack-fawn.vercel.app`.

## Passed gates
- BA/PM acceptance/test matrix, architecture/ADRs, product design, Red-first evidence, implementation, code review, security review, QA loop, final DBA review, and retrospective.
- TypeScript, ESLint, unit 5/5, PGlite database 9/9, production build, Playwright 9 passed/3 intentional project skips, dependency audit 0, diff checks, staged secret scan across 80 files, and Canvas 13 nodes/24 edges/0 missing files.
- Supabase: three immutable migrations checksum-skip on replay; zero fictional rows; throttle table/index, empty derived totals/cards, TLS client policy, and query-plan review pass.
- Vercel: database URL encrypted; username, bcrypt hash, and session secret Sensitive; canonical Auth.js URL configured. Plaintext password removed locally.

## Production automated evidence
`/` redirects unauthenticated visitors to `/login`; health returns 200/ok; required headers are present; invalid credentials return a generic 401-backed message. A short-lived Auth.js token signed with the ignored configured session secret exercised the same server-session boundary: empty state, six graph bars, create, effective-date price update, annual projection changes, permanent removal, logout, desktop/mobile no-overflow, no unexpected browser errors, and no secret markers all passed. Unique production QA rows and throttle state were removed and verified absent.

## Security status
No plaintext password, password hash, session secret, database URL, or token is tracked or printed. Server sessions guard all reads/actions; Zod and parameterized transactions guard writes; HMAC throttle identifiers avoid raw address storage. Production dependency audit reports zero vulnerabilities.

## Owner credential evidence
The owner confirmed that the configured username and replacement password successfully opened the production dashboard. The verifier intentionally cannot recover or log the plaintext after one-way bcrypt conversion. No protected-branch merge is performed.

## Rollback
Promote the prior Vercel deployment for application rollback. Migration 003 is forward-only and removed only known fictional IDs; retain its checksum and use forward-fix SQL. Preserve owner-entered data using Supabase backup/restore procedures.
