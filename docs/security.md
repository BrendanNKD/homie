# Authenticated Subtrack security baseline

## Trust boundaries
Untrusted browser → Vercel/Next.js/Auth.js → server-only postgres.js → local PostgreSQL or Supabase. Subscription data is private and is rendered or mutated only after a verified single-account session.

## Authentication and authorization
- Auth.js Credentials provides the login/session protocol; there is no signup, customer-auth server, OAuth provider, or browser database client.
- `AUTH_USERNAME`, bcrypt `AUTH_PASSWORD_HASH`, and `NEXTAUTH_SECRET` are server-only encrypted/ignored environment data.
- Every dashboard read is protected by `getServerSession`; every create/update/remove action independently verifies the session.
- Login failures remain generic and are throttled with an HMAC identifier; raw usernames, client addresses, passwords, and database errors are not persisted in throttle rows or logs.

## Data and input controls
- Zod bounds names, categories, UUIDs, decimal money, valid non-future dates, monthly/annual cadence, USD currency, and CSS color values.
- postgres.js parameters carry all user input. Mutations are transaction wrapped and historical prices use unique effective-date points.
- Migration 003 deletes only four known fictional IDs and dependent fictional rows. Unrelated-row preservation is tested.
- Runtime connection count is limited, TLS is required remotely, and prepared statements are disabled for pooled-endpoint compatibility.

## Browser and failure controls
Auth.js/Next.js same-origin and CSRF mechanisms, signed HttpOnly session cookies, CSP, frame denial, MIME sniff prevention, restrictive permissions, strict referrer policy, generic action failures, and no credential-bearing client variables.

## Single-account boundary
The global subscription tables are authorized only because exactly one account is configured. Adding another account is release-blocked until account ownership columns, scoped queries/mutations, migration, and cross-account denial tests exist.

## Release blockers
Missing/weak auth secret, plaintext credential in tracked/logged data, missing session check, failed checksum migration, fictional rows remaining, non-USD aggregation, high/critical production advisory, unbounded query, raw database errors, failed auth/CRUD/throttle/security tests, or absent owner approval for protected operations.
