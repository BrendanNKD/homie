# QA report — database-backed simplified dashboard

Date: 2026-07-30
Status: **Pass — local, Supabase, and deployed production verification complete**

## Passed evidence
- `npm run typecheck`
- `npm run lint`
- `npm run test:db`: 5 passed
- `npm run build`: Next.js dynamic `/` and `/api/health`; standalone output generated
- `npm run test:e2e`: 7 passed, 1 intentional desktop skip across desktop Chromium and Pixel 7
- `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities
- Dockerfile lint: no issues
- Compose YAML parse: passed
- `git diff --check`: passed at implementation checkpoint
- Canvas: 11 nodes, 20 edges, 0 missing files

## Functional observations
Dashboard displayed `$37.97` current-month charges, `$587.73` total charges, six ordered bars, and four active cards. Netflix and Figma displayed past prices; Spotify and iCloud displayed explicit no-history states. No add/search/reminder controls were present. Desktop width matched scroll width; mobile E2E found no overflow. Browser console had no application errors in production mode.

## Failure-state evidence
Without `DATABASE_URL`, `/` returned HTTP 200 with “Your subscription data is taking a pause,” `/api/health` returned 503, the generic message rendered, and browser text contained no `DATABASE_URL` value/name.

## Defects returned and resolved
1. `DB-001` pgcrypto unavailable in embedded PostgreSQL → extension removed; UUID remains core-supported; 5 DB tests passed.
2. `UI-001` React lint rejected JSX inside try/catch → data loading/rendering separated; lint passed.
3. `QA-001` dev-mode CSP eval warnings → E2E changed to standalone production server.
4. `QA-002` POSIX env syntax failed under Windows Playwright → cross-env added.
5. `QA-003` parallel browser workers reset PGlite socket connections → test harness serialized; 7/7 applicable tests passed.

## Supabase evidence
The migration runner applied 2 migrations and checksum-skipped both on replay through the owner’s direct pool link. Remote DBA checks passed TLS-required connection, counts, migration ledger, six-month/current/total aggregates, four subscription cards, and query-plan node review. The full production standalone Playwright suite then ran against Supabase: 7 passed and 1 intentional desktop skip.

## Production evidence — 2026-07-30T09:52:35Z
`https://subtrack-fawn.vercel.app` and `/api/health` returned 200. Required security headers were present. Desktop 1440×1000 and mobile 390×844 each rendered 4 cards, 6 bars, `$37.97` current spend, and `$587.73` total spend with no overflow, console/page errors, or database-credential markers. Manual desktop review found no clipping or broken styling.

## Non-blocking evidence debt
Docker runtime execution remains pending because Docker is unavailable on this host; Dockerfile and Compose static gates pass.
