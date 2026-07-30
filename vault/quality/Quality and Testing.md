# Quality and Testing

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../product/Product and Scope]], [[../architecture/UI and Design System]], [[../architecture/Security and Privacy]], [[../operations/Deployment and Operations]]

## Delivery gates
1. Requirements, architecture, security baseline, and design accepted.
2. Full-stack implementation runs typecheck, lint, and build.
3. Tech lead reviews actual diff and dependency behavior.
4. QA runs browser matrix; every defect returns to implementation, is fixed, and is retested.
5. Security and release-readiness evidence gates deployment.

## Automated matrix
Playwright runs desktop Chromium and Pixel 7 profiles. Covered paths:
- seeded financial metrics and response hardening headers;
- subscription table presence;
- search, empty state, and recovery;
- invalid add form errors;
- valid add flow, success announcement, total update, and added row;
- mobile header/sidebar transformation and viewport overflow.

## Latest evidence — 2026-07-30
- Typecheck: passed.
- ESLint: passed.
- Production build: passed; `/` statically prerendered.
- Playwright: 7 passed, 1 intentional desktop skip.
- Production dependency audit: zero vulnerabilities.
- Production browser console: zero messages and errors.

## Defect loop record
`QA-ENV-001`: E2E originally reached a legacy IPv4 listener via `127.0.0.1`. Full-stack analysis identified hostname/listener divergence; configuration changed to `localhost`, report directories were separated, and the full suite passed. No reproducible product defects remained.

Detailed evidence: `docs/test-plan.md`, `docs/qa-report.md`, and `docs/code-review.md`.
