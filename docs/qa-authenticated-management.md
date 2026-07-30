# QA evidence — authenticated management

Evidence time: 2026-07-30T10:50:02Z
Decision: **Pass for DBA gate**

## TDD Red
- Unit/database Red: 4 behavior failures mapped to missing credential verification, missing subscription validation, four remaining fictional rows, and old charge-ledger graph behavior.
- Browser Red: build passed, then 8 behavior tests failed because `/login` and protected CRUD did not exist; 2 project-specific scenarios were intentionally skipped.

## Final local Green
- TypeScript: pass.
- ESLint: pass.
- Unit: 4/4 pass (valid/generic-invalid credentials; valid and unsafe/inconsistent input).
- Database/PGlite: 9/9 pass (immutable migrations, exact cleanup, unrelated preservation, constraints, indexes, empty/derived totals, historical effective prices, bounded no-N+1 read).
- Production build: pass; `/`, `/login`, and Auth.js routes dynamic as expected.
- Playwright: 9 pass, 3 intentional project-specific skips across desktop/mobile. Covered redirect, security headers, generic failure, login/logout, empty state, create/update/remove, graph/totals recalculation, mobile overflow, and five-failure throttle.
- Production dependency audit: 0 vulnerabilities.
- `git diff --check`: pass.

## Defects found and closed
Transaction used a nonexistent `effective_to` column; invalid-login locator collided with Next route announcer; diagnostic PGlite process briefly retained its port; date validation accepted impossible/future records; arbitrary usernames could expand throttle rows. Each was corrected and the full applicable suite reran Green.

## Remaining release QA
Production environment/migration/login/CRUD/logout/header/browser-console and credential-leak verification must run after secure secret setup and deployment.
