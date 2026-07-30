# ADR-008 — Auth.js credentials for one configured account

Status: Accepted
Date: 2026-07-30
Decision owners: Engineering CTO + solution architect

## Context and drivers
The owner requests one username/password account without a custom customer-auth service. The application must protect reads/writes while keeping credentials outside source and database content.

## Options
1. NextAuth/Auth.js Credentials with JWT and environment-backed hash.
2. Supabase Auth/OAuth.
3. Custom auth/session service.
4. Remain public/read-only.

## Decision
Use stable `next-auth` Credentials with JWT session, custom login, bcrypt hash, sensitive environment secret, generic errors, server-side authorization, and hashed login throttling. No adapter/signup/reset.

## Consequences
Fast, dependency-compatible single-user delivery and no plaintext storage. Negative: no recovery, federation, multi-user ownership, or enterprise distributed abuse controls. Password rotation is an environment/redeploy operation.

## Validation
Auth unit/integration/browser negative paths, session cookie/CSRF behavior, direct mutation denial, dependency audit, staged/live secret scan.

## Supersession
Any customer/multi-user scope must supersede this ADR with managed identity, ownership/RLS, recovery, and authorization architecture.

References: owner request; Auth.js Credentials and installation guidance accessed 2026-07-30.
