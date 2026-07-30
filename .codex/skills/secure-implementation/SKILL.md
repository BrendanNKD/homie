---
name: secure-implementation
description: Implement approved application contracts test-first with server-side auth, validation, transactions, and evidence.
---

# Secure implementation

1. Confirm approved spec, ADRs, design, and failing-test evidence.
2. Work only in the assigned isolated worktree.
3. Implement the smallest change consistent with existing patterns.
4. Enforce authentication and authorization inside every read/write boundary; never trust hidden fields or client state.
5. Validate and normalize server-side; use parameterized SQL and explicit transactions.
6. Hash credentials with an approved password KDF; keep hashes/session secrets in ignored or encrypted environment variables.
7. Return generic auth/database errors and redact logs/artifacts.
8. Run targeted tests first, then type, lint, database, build, browser, dependency, and diff checks.
9. Hand off the actual diff/evidence to independent code, security, and QA reviewers; fix and repeat until all pass.

Do not merge, deploy, weaken tests, or bypass a review finding.
