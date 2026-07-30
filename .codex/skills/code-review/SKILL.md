---
name: code-review
description: Independently review diffs for correctness, maintainability, performance, compatibility, and test sufficiency.
---

# Code review

1. Read requirements, ADRs, design, test matrix, diff, and surrounding code.
2. Map implementation to each acceptance criterion and identify missing behavior.
3. Inspect edge cases, state transitions, errors, concurrency, transaction semantics, query bounds, accessibility, and compatibility.
4. Confirm tests assert behavior rather than implementation detail and would catch regressions.
5. Classify findings as blocking or non-blocking with file evidence and remediation.
6. Return changes-required, approve-with-notes, or approve.
7. After corrections, review the new diff and rerun targeted checks.

Independent review cannot be replaced by implementer self-report. Never approve with failing required tests or unresolved high-risk findings.
