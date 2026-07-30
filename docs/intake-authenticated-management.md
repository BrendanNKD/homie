# Authenticated subscription management — intake

Date: 2026-07-30
Status: Approved from owner request
Target: `feature/authenticated-subscriptions` in isolated `homie-auth` worktree, stacked on verified Supabase commit `82301ee`

## Problem and user
A single owner needs to sign in and maintain actual subscriptions. The existing public read-only dashboard contains fictional records and a manually seeded charge graph.

## In scope
- One configured username and one password verified through NextAuth/Auth.js Credentials.
- Protected dashboard and mutations.
- Create, edit, and remove subscriptions; append/correct effective-dated prices.
- Remove exactly the known fictional records.
- Empty-state onboarding.
- Six-month recurring-spend graph derived automatically from subscription and price history.
- Engineering agent roster, TDD/review/DBA workflow, and retrospective improvement mechanism.

## Exclusions
- Registration, password reset, email/OAuth/passkeys, multiple users/tenants, sharing, payments, reminders, import, and customer auth service.
- Actual bank/card charges or expense reconciliation.
- Production mutation testing without explicit approval.

## Constraints and assumptions
- Username is non-secret; plaintext password, password hash, session secret, and DB URLs remain server-only.
- Current data is known fictional seed data; cleanup targets only the fixed seed IDs.
- One-account architecture means all subscription rows belong to that account implicitly. Multi-user expansion requires ownership columns and authorization redesign.
- No fallback dummy data.

## Risks
Credential brute force, missing mutation authorization, destructive deletion, stale graph math, CSRF/session misconfiguration, leaked secrets, and migration drift.

## Acceptance summary
Unauthenticated visitors see only login; valid login reaches an empty dashboard after cleanup; invalid login is generic; authenticated owner can create/edit/remove; price changes alter history/graph automatically; logout revokes UI access; direct mutation without session is denied; all gates and workflow artifacts pass before release.
