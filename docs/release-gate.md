# Release readiness — database-backed Subtrack

Date: 2026-07-30
Decision: **READY for feature-branch push and Vercel production deployment.**

## Passed gates
Requirements/architecture/design, DBA schema/query review, TypeScript, lint, PostgreSQL integration, local and Supabase migration replay/checksum, Supabase remote counts/aggregates/query plans, production build, Supabase-backed production-runtime E2E, manual desktop review, generic failure state, production dependency audit, Dockerfile lint, Compose parse, security review, Vercel encrypted environment configuration, and knowledge-graph validation pass.

## Remaining deployment evidence
Push the feature branch, deploy Vercel production, and verify root/health 200, expected database values, headers, responsive rendering, browser console, and secret absence. Docker is absent on this host, so Compose runtime evidence remains documented local-operations debt but does not block the Supabase/Vercel demo.

## Security status
No public write path, browser DB SDK, user data, or committed secret exists. Runtime reads are static/bounded and server-only. Production dependency audit reports zero vulnerabilities. Release remains blocked if any remote response/log exposes a connection detail or if health/data verification fails.

## Deployment and rollback
After Supabase migration and Vercel secret configuration, deploy with Vercel CLI and verify root/health 200, expected DB values, headers, console, and secret absence. Roll back the application by promoting the prior Vercel deployment. Preserve applied migration checksums and use forward-fix SQL; destructive database rollback requires explicit owner approval.
