# Quality and Testing

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../product/Product and Scope]], [[../architecture/Data Architecture]], [[../architecture/UI and Design System]], [[../architecture/Security and Privacy]], [[../operations/Deployment and Operations]]

## Evidence-gated sequence
Intake → BA/PM acceptance and test matrix → CTO/architecture → product design → Red tests → implementation → iterative code/security/QA repair → final DBA gate → release → retrospective improvement. Bug fixes require reproduction, a regression test, minimal repair, and relevant full gates.

## Current release-candidate evidence — 2026-07-30
- TypeScript and ESLint: passed.
- Unit/domain: 5/5 passed, including constant-path credentials, unsafe/calendar validation, and LF/CRLF/CR migration checksums.
- PGlite database integration: 9/9 passed, including targeted cleanup preservation, constraints, effective historical prices, bounded reads, and indexes.
- Next.js production build: passed; `/`, `/login`, Auth.js, and health routes compiled.
- Playwright standalone runtime: 9 passed and 3 intentional project-specific skips across desktop/mobile projects.
- Covered redirect, generic invalid login, valid login, empty state, create/edit/price/remove, graph refresh, logout, mobile overflow, and throttle blocking.
- Production dependency audit: zero vulnerabilities; diff/syntax checks passed.
- Supabase replay: all three checksummed migrations skipped on replay; zero fictional subscriptions/prices/charges and throttle schema verified.
- DBA plans: bounded spending and subscription plan nodes reviewed; empty-state sequential scans are expected on the empty release dataset.
- Docker runtime remains unavailable; PGlite and Supabase provide the executable PostgreSQL evidence.

## Defect and improvement loop
- Mutation design was reconciled to actual immutable effective-date columns after SQLSTATE 42703; architecture gate now requires schema-column/constraint/index evidence.
- Windows checkout CRLF bytes initially disagreed with LF migration-ledger hashes; canonical content and a regression test now make checksums portable.
- Test socket child cleanup is verified to prevent retained ports.
- Generated E2E credentials are independent random values; owner credentials never enter fixtures.

Production verification passed redirect/login/health/headers, expected invalid-login 401, signed-session CRUD and graph refresh, logout, mobile layout, browser-console classification, non-leakage, targeted cleanup, and owner-confirmed username/password login.
