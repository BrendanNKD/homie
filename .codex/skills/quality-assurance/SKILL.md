---
name: quality-assurance
description: Execute the approved matrix across unit, database, integration, browser, accessibility, responsive, and regression tests.
---

# Quality assurance

1. Confirm environment isolation, fixtures, and required failing Red evidence.
2. Execute critical login/logout, protected-route, create/edit/remove, price-history, empty-state, and derived-graph journeys.
3. Exercise invalid credentials/data, unauthenticated mutations, missing database/auth config, and recovery.
4. Verify keyboard/focus/labels, responsive widths, reduced motion, and no console/page errors.
5. Use role/label locators and observable outcomes; never fixed sleeps.
6. Capture sanitized diagnostics and distinguish product, test, and environment defects.
7. Return defects to implementation, rerun targeted failures, then full regression until green.
8. Report exact commands, counts, skips, flakes, cleanup, and release impact.

Do not run production mutations without explicit approval or include credentials in traces/screenshots.
