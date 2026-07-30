# Security and Privacy

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[System Architecture]], [[Data Architecture]], [[Components and Data Flow]], [[../quality/Quality and Testing]], [[../operations/Deployment and Operations]]

## Assets and boundaries
Protect private subscription data, database/session/password-hash secrets, session integrity, throttle privacy, migration provenance, and deployment availability. Boundary: untrusted browser → Vercel Next.js/Auth.js → server-only postgres.js → Supabase session pool/PostgreSQL.

## Controls
- One account is configured by sensitive `AUTH_USERNAME`, bcrypt `AUTH_PASSWORD_HASH`, and `NEXTAUTH_SECRET`; plaintext `AUTH_PASSWORD` is removed after local hashing.
- Auth.js Credentials uses JWT sessions, generic errors, and constant-path bcrypt comparison for unknown/misconfigured usernames.
- Every dashboard read and server action calls `getServerSession`; no client account identifier grants authority.
- Failed login throttling is database-backed: five failures per fifteen-minute window, HMAC identifier, no raw address, successful-login reset, and retention cleanup.
- FormData is parsed and bounded with Zod; SQL is parameterized and write groups are transactional.
- `DATABASE_URL` is server-only, ignored locally, encrypted in Vercel, TLS-required remotely, `max: 1`, and `prepare: false` for pool compatibility.
- Generic UI/health responses omit credentials and raw database errors.
- CSP, frame denial, MIME-sniff denial, restricted permissions/referrers, HTTPS, and HSTS remain release controls.
- Staged-secret scanning rejects database/token/auth-secret assignments and bcrypt hashes in tracked content.

## Scope limits
This is a temporary single-account model: no signup, reset, customer authentication server, tenant administration, OAuth, or second user. Adding another account requires ownership columns, authorization tests, and likely RLS. Permanent removal intentionally sacrifices application-level audit history and should be revisited if retention requirements emerge.

## Verification state
Local unit/database/build/browser/security gates pass; production dependencies report zero vulnerabilities. Supabase records all three migrations, zero fictional rows, the throttle table/index, empty derived output, and acceptable reviewed plans. Production deployment verification remains the final release step.

Canonical reports: `docs/security.md`, `docs/security-authenticated-management.md`, and `docs/release-gate.md`.
