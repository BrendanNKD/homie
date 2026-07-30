# Authenticated subscription management specification

Version: 3.0
Date: 2026-07-30
Owners: Product manager + business analyst
Source: owner request and verified database-backed Subtrack baseline

## Functional requirements
- **AUTH-001:** `/` requires an authenticated signed JWT session; unauthenticated access redirects to `/login`.
- **AUTH-002:** Credentials login accepts only the configured normalized username and bcrypt-verified password; error text does not reveal which field failed.
- **AUTH-003:** Logout ends the session and prevents dashboard/mutation access.
- **AUTH-004:** Authentication is provided by NextAuth/Auth.js Credentials; no custom customer-auth server or signup flow exists.
- **AUTH-005:** Failed login attempts are throttled per hashed username/client identifier without storing raw client addresses.
- **SUB-001:** Authenticated owner can create a subscription with name, category, monthly/annual cadence, start date, current price, currency, and effective date.
- **SUB-002:** Authenticated owner can update metadata/status and append or correct effective-dated price history.
- **SUB-003:** Authenticated owner can remove a subscription only after explicit confirmation; related price/legacy charge rows are removed transactionally.
- **SUB-004:** Server validates all fields and authorizes every mutation; client-provided identity is ignored.
- **DATA-001:** Migration removes only four known fictional seed subscriptions and dependent fictional rows; no broad truncate/drop.
- **DATA-002:** Empty database renders useful zero totals, six zero bars, and add-subscription guidance.
- **GRAPH-001:** Six monthly points derive from active subscription price history. Monthly subscriptions contribute price; annual subscriptions contribute price/12. Price effective at each month end is used.
- **GRAPH-002:** Current monthly commitment equals the latest graph point; annual commitment equals current monthly commitment × 12. Legacy charge rows do not drive the graph.
- **HIST-001:** Current and prior prices remain visible and ordered by effective date.

## Non-functional requirements
- **SEC-001:** Plaintext password is never committed, logged, sent in URLs, or stored in memory; hash and session secret are encrypted/ignored environment values.
- **SEC-002:** Remote database TLS, parameterized SQL, bounded reads, generic errors, CSRF/session cookie controls, CSP/security headers, and production dependency audit remain gates.
- **ACC-001:** Login and CRUD are keyboard usable, labeled, focus-visible, error-associated, responsive at 390/1440 widths, and reduced-motion aware.
- **OPS-001:** Ordered checksum migration, health check, rollback notes, and sanitized auth/database diagnostics exist.
- **WF-001:** BA/PM test intent, CTO/architect approval, designer approval, Red evidence, iterative code/security/QA gates, final DBA gate, owner release approval, and retrospective are documented.

## Acceptance examples
- **AC-01:** Given no session, when `/` or a mutation is requested, then login/denial occurs and no subscription data changes.
- **AC-02:** Given incorrect credentials, login remains on a generic error state; given configured credentials, it reaches `/`.
- **AC-03:** Given no subscriptions, the dashboard shows 0 active, `$0.00` commitments, and six zero graph points.
- **AC-04:** Creating a monthly `$12.00` subscription makes current monthly `$12.00` and annual `$144.00`; creating an annual `$120.00` subscription adds `$10.00` monthly equivalent.
- **AC-05:** Adding a later effective price changes later graph points and preserves prior price history.
- **AC-06:** Removing a subscription after confirmation removes it and recalculates commitments; canceling confirmation does nothing.
- **AC-07:** Invalid/oversized/negative/future-inconsistent input yields field errors and no partial write.

## Release blockers
Plaintext credential exposure, missing mutation auth, failed cleanup/migration replay, graph mismatch, unresolved high security/review/QA finding, absent DBA gate, or unverified rollback/configuration.
