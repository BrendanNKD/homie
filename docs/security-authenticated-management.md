# Security review — authenticated subscription management

Reviewed: 2026-07-30T10:50:02Z
Reviewer role: security reviewer
Decision: **Conditional pass for DBA/release**

## Threat model and controls
- Credential stuffing/brute force: bcrypt verification, generic errors, HMAC(account + client) database throttle, five-failure/15-minute block, 24-hour stale retention.
- Session theft/forgery: Auth.js signed JWT session, 12-hour maximum age, server-only 32+ byte secret, HttpOnly/SameSite cookie behavior, HTTPS in production.
- CSRF/cross-origin mutation: Auth.js CSRF handling plus Next.js server-action same-origin checks; every action reauthorizes server-side.
- IDOR/tenant escape: one configured account and no client identity input; UUID inputs are validated. A second account is prohibited until ownership migration/authorization tests exist.
- Injection/XSS: Zod field bounds, USD-only aggregate, parameterized postgres.js, React escaping, strict color/date/amount validation, CSP/frame/object restrictions.
- Secret exposure: no plaintext password/hash/session secret in tracked source, server-only auth modules, encrypted/ignored env ownership, enhanced staged-secret patterns, generic logs/errors.
- Data integrity: transaction-wrapped create/update/remove; immutable effective-date history points; exact fictional-ID cleanup; unrelated-row preservation test.

## Evidence
TypeScript, ESLint, unit 4/4, database 9/9, browser 9 passed/3 intentional skips, production dependency audit 0 vulnerabilities, build, diff check, and source secret-pattern search passed.

## Release conditions
1. Generate bcrypt hash and independent session secret from an ignored local env file; never pass plaintext through CLI arguments or Vercel logs.
2. Configure `AUTH_USERNAME`, `AUTH_PASSWORD_HASH`, `NEXTAUTH_SECRET`, and `NEXTAUTH_URL` as encrypted Vercel environment variables.
3. Apply migration 003 deliberately, verify migration checksum/counts, and confirm fictional rows are zero before deployment.
4. Run staged-secret scan and production login/CRUD/headers verification without printing credentials.

## Residual risks
- Static single-account passwords lack MFA and centralized breach detection; acceptable only for the requested personal one-account release.
- Distributed attacks across many source addresses can exceed per-client throttling; Vercel edge/WAF controls are recommended if exposure grows.
- Existing CSP permits inline scripts/styles for current Next.js compatibility; tightening to nonce-based CSP is future hardening.
