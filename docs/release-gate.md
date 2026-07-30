# Release readiness — database-backed Subtrack

Date: 2026-07-30
Decision: **PASS — production deployed and verified.**

## Passed gates
Requirements/architecture/design, DBA schema/query review, TypeScript, lint, PostgreSQL integration, local and Supabase migration replay/checksum, Supabase remote counts/aggregates/query plans, production build, Supabase-backed production-runtime E2E, manual desktop review, generic failure state, production dependency audit, Dockerfile lint, Compose parse, security review, Vercel encrypted environment configuration, and knowledge-graph validation pass.

## Production deployment evidence — 2026-07-30T09:52:35Z
Implementation commit `8209cd9b55a23d8ee345162c2850d72a76744d25` was pushed on `feature/supabase-dashboard`. Vercel built Next.js 16.2.12 and aliased production to `https://subtrack-fawn.vercel.app`. Root and health returned 200; Supabase aggregates/cards, required headers, desktop/mobile layouts, browser console, and secret-absence checks passed. Docker is absent on this host, so Compose runtime evidence remains documented local-operations debt and does not block the verified Supabase/Vercel demo.

## Security status
No public write path, browser DB SDK, user data, or committed secret exists. Runtime reads are static/bounded, read-only, TLS-required, and server-only. Production dependency audit reports zero vulnerabilities. Live responses and rendered HTML passed database-credential leakage checks.

## Deployment and rollback
After Supabase migration and Vercel secret configuration, deploy with Vercel CLI and verify root/health 200, expected DB values, headers, console, and secret absence. Roll back the application by promoting the prior Vercel deployment. Preserve applied migration checksums and use forward-fix SQL; destructive database rollback requires explicit owner approval.
