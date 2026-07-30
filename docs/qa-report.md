# QA execution report

Executed: 2026-07-30T08:01:04Z
Environment: Next.js 16.2.12, Chromium, desktop Chrome profile, Pixel 7 profile, local production server.
Gate: **Passed**

## Automated result
`npm run test:e2e`: **7 passed, 1 skipped** in 4.2 seconds. The skip is the desktop copy of a mobile-only responsive assertion.

## Scenarios passed
- Seeded dashboard metrics and production security headers.
- Search, no-results state, and clear-filter recovery.
- Empty add form shows accessible errors.
- Valid add form adds a row, announces success, and updates monthly spend.
- Pixel 7 layout hides the desktop sidebar, preserves the primary action, and has no viewport overflow.
- Desktop visual review found no product clipping, overlap, or layout blocker.
- Production browser console: zero messages and zero JavaScript errors.

## QA/full-stack iteration log
### QA-ENV-001 — E2E suite opened a legacy application
- Reproduction: Run the initial suite with base URL `http://127.0.0.1:3000` while the new dev server is available on `http://localhost:3000`.
- Expected: Subtrack dashboard.
- Actual: A separate legacy HOMIE process bound to IPv4 loopback answered the request.
- Classification: Test-environment defect, not a product defect.
- Full-stack identification: Hostname resolution reached different listeners on the occupied port.
- Fix: Pointed Playwright base URL and readiness URL to `http://localhost:3000`; moved the HTML report outside `test-results` to avoid artifact-folder collision.
- Retest: Full matrix passed, 7 passed and 1 intentional skip.

## Remaining defects
No reproducible MVP product defects remain from the executed matrix.
