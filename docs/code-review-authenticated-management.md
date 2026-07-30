# Code review — authenticated subscription management

Reviewed: 2026-07-30T10:50:02Z
Reviewer role: independent code reviewer
Decision: **Pass for DBA gate**

## Scope
Auth.js Credentials integration, JWT session boundary, login UI, transactional create/update/remove actions, validation, derived commitment SQL, cleanup/throttle migration, E2E harness, and agent/workflow artifacts.

## Findings resolved in loop
1. Replaced invalid `effective_to` mutation logic with the immutable schema’s effective-date point invariant and append-or-correct upsert.
2. Added robust calendar/future-date validation and associated field errors.
3. Keyed login throttling to the configured account/client rather than arbitrary supplied usernames; added 24-hour cleanup.
4. Added targeted-cleanup preservation proof and historical-price query coverage.
5. Removed embedded dummy bcrypt literal rather than weakening the staged-secret scanner.
6. Corrected dialog type narrowing, server/client rendering boundaries, generated-report lint ignores, and E2E locator isolation.

## Review decision
No open correctness, maintainability, compatibility, or test-quality blocker. Every server mutation resolves a verified session, validates bounded input, uses parameterized SQL in a transaction, and returns sanitized results. Queries are bounded and avoid N+1 access.

## Residual notes
The intentionally single-account/global-data model must be migrated to persisted account ownership before any second account is introduced. Protected-branch merge remains owner-gated.
