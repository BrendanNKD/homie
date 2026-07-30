# Engineering session handoff — authenticated Subtrack

Generated: 2026-07-30T12:17:23Z
Project: Subtrack
Branch: `feature/authenticated-subscriptions`
Worktree: `C:/Users/ahbre/HermesWorkspaces/engineering/homie-auth`
Production: `https://subtrack-fawn.vercel.app`

## Current phase
Released and independently verified. The feature branch is pushed and clean. No protected-branch merge has been performed.

## Version provenance
- Implementation deployed to Vercel: `2a7797dd6ddd981a63e8105a79944996db40f428` — `feat: add authenticated subscription management`
- Latest pushed evidence commit before this handoff: `d6c08348bd26653a37812a2fc057a0636a55a3fc` — `docs: record authenticated production verification`
- Remote branch: `feature/authenticated-subscriptions`

## Delivered behavior
- Unauthenticated `/` requests redirect to `/login`.
- One environment-configured account authenticates through Auth.js Credentials.
- Password verification uses bcrypt cost 12; JWT sessions expire after 12 hours.
- Authenticated owner can create, edit, change effective price, end, permanently remove, and review subscriptions.
- Every private read and server action verifies the server session; client identifiers do not grant authority.
- FormData is validated with bounded Zod schemas and real UTC calendar-date checks.
- Empty data renders an honest empty state and six zero graph months; no fictional fallback arrays remain.
- Graph months and annual projection derive from PostgreSQL subscriptions and effective-dated price history.
- Database-backed login throttling allows five failures per fifteen-minute window and stores HMAC identifiers rather than raw usernames/addresses.
- Logout, generic invalid-login behavior, responsive desktop/mobile layouts, security headers, and sanitized unavailable states are implemented.

## Database state and migrations
- `001_schema.sql` and `002_seed_test_data.sql` remain immutable.
- `003_authenticated_management.sql` removes only the known fictional UUIDs and creates `auth_login_throttles` plus cleanup index.
- Migration runner canonicalizes LF/CRLF/CR before SHA-256 comparison; regression coverage prevents Windows checkout drift.
- Supabase records migrations 001–003 and checksum-skips all three on replay.
- Verified remote release state: 0 subscriptions, 0 price rows, 0 charges, 3 migration-ledger rows.
- Throttle table/index, six zero graph months, zero current commitment, zero annual projection, zero cards, and bounded query plans pass.
- Production QA subscription and throttle rows were removed and verified absent after testing.

## Authentication and secret posture
Required server-only variable names:
- `AUTH_USERNAME`
- `AUTH_PASSWORD_HASH`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL`
- `DATABASE_URL` or deliberate-migration `DIRECT_URL`

Vercel Production stores username, bcrypt hash, and session secret as Sensitive values. The database URL remains encrypted. The temporary plaintext password was read only from ignored `.env.local`, hashed, removed, and never committed or printed. Do not inspect, output, copy, or stage ignored environment files.

The owner manually confirmed the configured username/password opens the production dashboard. Automated production CRUD used a short-lived Auth.js token signed from the ignored session secret, exercised the same server-session authorization boundary, and performed targeted cleanup.

## Test and release evidence
Latest verified gates:
- TypeScript: passed.
- ESLint: passed.
- Unit/domain: 5/5 passed.
- PGlite database integration: 9/9 passed.
- Next.js 16.2.12 production build: passed.
- Playwright standalone runtime: 9 passed, 3 intentional project-specific skips.
- Production dependency audit: 0 vulnerabilities.
- Staged secret scans: passed, including the 80-file implementation commit.
- Obsidian Canvas: 13 nodes, 24 edges, 0 missing files.
- Production health: HTTP 200 with `ok`.
- Production verifier: redirect, login page, expected generic invalid-login 401, headers, health, signed-session authorization, empty state, create, effective-price update, graph/projection refresh, remove, logout, desktop/mobile overflow, unexpected browser errors, non-leakage, and targeted cleanup all passed.
- Owner credential-entry verification: passed.

Canonical reports:
- `docs/release-gate.md`
- `docs/qa-report.md`
- `docs/database-review.md`
- `docs/code-review-authenticated-management.md`
- `docs/security-authenticated-management.md`
- `docs/qa-authenticated-management.md`

## Engineering workflow and team model
Repository workflow: intake → BA/PM acceptance and test matrix → CTO/architecture → product design → Red tests → implementation → iterative code/security/QA repair → final DBA gate → release → retrospective.

Repository-local role definitions and matching skills exist under `.codex/agents/` and `.codex/skills/` for business analysis, product management, solution architecture, product design, implementation, code review, security, QA, DBA, and workflow stewardship. Bug fixes require reproduction, a failing regression test, minimal repair, relevant reruns, and the same review/DBA/release discipline.

Workflow 1.1 improvements recorded during this session:
- Architecture must inspect immutable applied columns, constraints, and indexes before mutation design.
- Migration checksums must canonicalize platform line endings.
- Bounded DB/browser harnesses must verify test ports are released.
- Secret scanner findings are repaired rather than casually allowlisted.

## Architecture decisions
- Temporary single-account Auth.js Credentials model; no signup, reset, OAuth, customer auth server, or second account.
- JWT session identity is the only mutation authority.
- Server actions perform session checks, Zod validation, parameterized SQL, and transactions.
- Price history uses unique `(subscription_id, effective_from)` points. Same-date updates correct a point; later dates append history.
- Monthly cadence contributes full price per graph month; annual cadence contributes price/12. Annual projection is current monthly commitment × 12.
- Normal application startup never runs migrations.
- Permanent removal intentionally deletes dependent history; ending preserves it.
- PGlite provides executable local PostgreSQL-compatible evidence because Docker is unavailable on this host; Supabase remains the remote DBA gate.

## Residual risks and boundaries
- A second user is prohibited until ownership columns, authorization rules/tests, and likely RLS are designed.
- Permanent removal sacrifices application-level audit history; revisit if retention requirements emerge.
- Owner-entered production data requires Supabase backup/restore operations; migration seed replay is no longer a recovery strategy.
- Docker runtime evidence remains unavailable on this host, though Docker/Compose assets remain in the repository.
- The production deployment contains the implementation commit; the later evidence commit changes verifier/docs only and does not require redeployment.
- SSH push is unavailable on this host; authenticated HTTPS push succeeded without exposing a token.
- Protected-branch merge, release promotion changes, and multi-user expansion remain owner approval gates.

## Continuation procedure
1. Read `AGENTS.md`, `docs/engineering-workflow.md`, and this handoff.
2. Confirm the worktree is clean and the remote feature branch matches local before new work.
3. Never print or stage `.env.local`, `.env.e2e.local`, `.vercel/`, hashes, tokens, session secrets, or database URLs.
4. For a bug, reproduce and add a failing regression test before the smallest fix.
5. Rerun typecheck, lint, unit, database, build, E2E, audit, diff, secret, security, QA, and DBA gates appropriate to the change.
6. Use `scripts/verify-deployment.mjs` only with the approved ignored environment and canonical HTTPS URL; it creates unique fictional QA data and guarantees targeted cleanup.
7. Update release/QA/DBA/vault evidence after any new deployment.
8. Request explicit owner approval before merging the feature branch into a protected branch.

## Next owner decision
Review `feature/authenticated-subscriptions` and approve or decline a pull request/protected-branch merge. No implementation, release, security, QA, or DBA blocker remains.
