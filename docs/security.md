# MVP security baseline

## Threat model
Assets are application integrity, visitor privacy, and deployment provenance. Entry points are static navigation and an in-browser form. The browser, form input, package supply chain, Git remote, and deployment platform are trust boundaries.

## Controls
- No authentication, backend, API routes, persistence, cookies, analytics, or secrets.
- React text rendering only; no `dangerouslySetInnerHTML`.
- Length/type/range constraints and submit-time validation on demo input.
- Restrictive Content Security Policy and common browser hardening headers in `next.config.ts`.
- `X-Frame-Options: DENY`, `nosniff`, strict referrer policy, limited permissions policy.
- Dependency lockfile committed; production audit and build required before release.
- No sensitive values in source, logs, Vercel config, or Git metadata.

## Residual risk
The demo does not provide real account security or durable reminders. A future persistence/auth phase requires a new threat model covering identity, authorization, encryption, deletion, notification abuse, rate limiting, and tenant isolation.

## Gate
Release fails for a high/critical production dependency advisory, leaked secret, unsafe HTML sink, unexpected network endpoint, or absent security headers.
