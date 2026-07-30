---
id: eng-feature-playbook
network: engineering
note_type: process
status: active
last_updated: 2026-07-30
tags:
  - network/engineering
  - delivery
related:
  - "[[Coding Standards]]"
  - "[[Assessment API]]"
  - "[[Security and Threat Model]]"
---

# Feature implementation playbook

## Before code

1. State the user outcome and non-goals.
2. Identify affected domain notes, engineering notes, API fields, and threats.
3. Ask the architecture/domain agent to resolve policy or design ambiguity.
4. Record a new ADR only for a durable, cross-cutting decision.
5. Give the implementation agent a bounded slice and acceptance criteria.

## During implementation

- Keep contracts and UI states in sync.
- Preserve evidence IDs through all pipeline stages.
- Add safe timeout, validation, and degraded behaviour with each integration.
- Update the relevant context note in the same slice.
- Do not add unit-test scripts in this iteration.

## Review hand-off

Give the read-only review/security agent the changed files, intended behaviour,
relevant context, and checks already run. Resolve all critical/high findings and
either resolve or explicitly accept medium findings.

## Verification

```text
npm run check:vault
npm run typecheck
npm run lint
npm run build
```

When Docker is present, also inspect `docker compose config`, start the stack,
check `/api/health`, submit one scenario, and confirm citations resolve to
official links.

## Handoff record

Report implemented scope, changed contracts, verification results, Docker/model
requirements, known limitations, and the next safest extension.

