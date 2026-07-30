# Database and Supabase security baseline

## Trust boundaries
Untrusted visitor → Vercel/Next.js → server-only PostgreSQL driver → local PostgreSQL or Supabase. All displayed records are fictional public test data.

## Required controls
- `DATABASE_URL` is server-only, ignored locally, configured as encrypted Vercel environment data, and never prefixed `NEXT_PUBLIC_`.
- No database writes or API mutation routes are exposed to visitors.
- SQL is static; there is no visitor input in database queries.
- Runtime connection count is limited, TLS is required remotely, and prepared statements are disabled for pooled-endpoint compatibility.
- Database constraints enforce positive prices/charges, cadence, currency format, valid date ranges, uniqueness, and referential integrity.
- Production uses TLS through the Supabase connection URL and existing browser hardening headers.
- Errors are logged only as generic operational codes; connection strings and raw database errors are not sent to the browser.

## Supabase controls
Use the owner-approved direct/session pool URL for Vercel runtime and deliberate migrations. A transaction pooler remains an optional future topology if the owner chooses it and concurrency requires it. The current no-login MVP must contain fictional test data only. A future authenticated product requires tenant ownership, RLS, least-privilege runtime credentials, retention/deletion policy, and authorization tests.

## Release blockers
Missing database secret, failed migration, exposed credential, public write path, unbounded query, absent constraints/indexes, high/critical production advisory, or raw database error disclosure.
