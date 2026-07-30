# Engineering delivery workflow

Version: 1.1
Owner: Engineering CTO
Applies to: features, defects, security fixes, schema changes, and releases

## Principles
- Evidence before status; independent gates cannot be replaced by implementer self-review.
- Test-driven development (TDD): BA and PM define behavior and risk coverage before implementation; automation demonstrates Red before Green.
- Architecture and design precede code. Security and data constraints are architecture inputs, not late checks.
- Work occurs in isolated worktrees. Secrets stay in ignored/encrypted environment stores.
- A review failure returns to implementation; corrected work re-enters every affected gate.
- Production, protected merges, and destructive database actions require explicit owner approval.

## Feature workflow
```mermaid
flowchart LR
  O[Owner request] --> BA[BA requirements + acceptance]
  BA --> PM[PM scope + test strategy]
  PM --> C[CTO + architect design/ADRs]
  C --> D[Product design states]
  D --> R[Red: failing tests]
  R --> I[Implementation]
  I --> CR[Independent code review]
  I --> SR[Security review]
  I --> QA[QA matrix]
  CR -->|findings| I
  SR -->|findings| I
  QA -->|defects| I
  CR --> G{All three green?}
  SR --> G
  QA --> G
  G -->|yes| DBA[DBA final gate]
  DBA -->|findings| I
  DBA -->|pass| RR[Release readiness]
  RR --> AP[Owner approval]
  AP --> P[Production verification]
  P --> RET[Retrospective + workflow update proposal]
```

## Gate contracts
1. **Intake — BA:** requirement IDs, actors, data, errors, edge cases, exclusions, open decisions.
2. **Product/test intent — PM + BA:** acceptance matrix, priority, cheapest correct test level, release outcome.
3. **Architecture — CTO + architect:** verify actual immutable migrations at column/constraint/index level; then approve boundaries, contracts, auth/authz, data migration, ADRs, rollout/rollback, observability. Prior prose is not schema evidence.
4. **Design — designer:** login/dashboard/CRUD/empty/error/confirmation, accessibility, responsive behavior.
5. **Red — QA + implementation:** tests exist and fail for missing behavior, not harness/config errors.
6. **Green — implementation:** smallest approved change, targeted tests then regression.
7. **Review loop — code + security + QA:** parallel independent gates; every blocker returns to implementation and affected gates rerun.
8. **DBA:** migration replay/checksum, integrity, queries/plans, locking, cleanup scope, recovery, Supabase evidence.
9. **Release:** requirements traceability, all evidence fresh, secrets/config/rollback/health verified, owner approval recorded.
10. **Improve:** workflow steward records measured friction and proposes a versioned, reviewable change.

## Bug-fix workflow
1. BA captures expected/actual behavior, severity, reproduction, affected requirement, and regression scenario.
2. PM sets priority/scope; CTO/architect decides whether architecture/security/data are affected.
3. QA or implementation adds the smallest failing regression test (**Red**).
4. Designer reviews only when the visible interaction/content/state changes.
5. Implementation applies the smallest root-cause fix (**Green**).
6. Independent code, security, and QA gates run; DBA runs when schema/data/query behavior changes.
7. Release readiness and owner approval apply normally; no “small fix” bypass.
8. Retrospective updates tests/templates/skills only when evidence shows a repeatable process gap.

## Self-improvement controls
- Record observations in `docs/workflow-retrospectives.md`: date, evidence, root cause, proposal, owner, verification, outcome.
- Change one workflow variable at a time when practical; version this document.
- Never self-remove human approval, independent review, secret isolation, DBA, or safety gates.
- Retire stale or contradictory guidance when an improvement is accepted.
