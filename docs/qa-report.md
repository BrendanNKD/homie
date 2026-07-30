# QA report — authenticated subscription management

Date: 2026-07-30
Evidence time: 2026-07-30T12:04:00Z
Status: **PASS — local, Supabase, automated production, and owner credential verification complete**

## Release-candidate evidence
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run test:unit`: 5/5 passed.
- `npm run test:db`: 9/9 passed.
- `npm run build`: passed with dynamic `/`, Auth.js, health, and login routes.
- `npm run test:e2e`: 9 passed, 3 intentional project-specific skips across desktop/mobile.
- `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities.
- Staged secret scan: passed across 80 files.
- Canvas: 13 nodes, 24 edges, 0 missing files.

## Covered behavior
Unauthenticated redirect, generic invalid login, signed owner session, honest empty state, six derived months, create, update/effective price, annual projection refresh, remove, logout, mobile overflow, throttle blocking, sanitized failures, headers, and credential non-leakage.

## Supabase/DBA evidence
All three migrations checksum-skip on replay. Remote verification passes zero subscriptions/prices/charges, three ledger rows, throttle table/index, six zero months, zero commitment/projection/cards, TLS-required client policy, and bounded query-plan review. Targeted-cleanup tests prove unrelated rows survive migration 003.

## Production evidence
Vercel deployed commit `2a7797dd6ddd981a63e8105a79944996db40f428` to `https://subtrack-fawn.vercel.app`. Automated production verification passed redirect, login page, expected generic invalid-login 401, health, headers, signed-session authorization, empty state, CRUD, graph/projection recalculation, logout, desktop/mobile layout, no unexpected browser errors, no secret markers, and targeted cleanup. One accumulated release-test throttle row was deliberately removed before the final clean run; the final verifier removed its own bounded-run throttle and subscription rows.

## Defect loop
- Actual effective-date schema replaced stale `effective_to` assumptions; regression tests pass.
- Migration checksums canonicalize LF/CRLF/CR; immutable remote hashes match.
- Secure auth-env parser trims manually entered auth-key/value whitespace before one-way hashing.
- Test-only credentialed URL literal was removed rather than allowlisted by the secret gate.
- Production verifier now waits for server-action revalidation and classifies only the expected invalid-login 401 as non-defect.

## Owner credential evidence
The owner confirmed that the configured username and replacement password successfully opened the canonical production dashboard. Automated tooling did not retain or recover the plaintext password.
