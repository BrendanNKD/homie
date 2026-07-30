---
id: adr-002
network: engineering
note_type: adr
status: accepted
last_updated: 2026-07-30
tags:
  - network/engineering
  - adr
related:
  - "[[RAG Pipeline]]"
  - "[[Assessment API]]"
---

# ADR-002: Evidence-first agent pipeline

## Decision

Implement retrieval, domain analysis, explanation, and review as explicit,
schema-validated TypeScript stages. Citation IDs originate in retrieval and are
allowlisted through every later stage. No autonomous tool loop or generic agent
framework is used.

## Consequences

The flow is inspectable and its failure modes are predictable. It is less
flexible than an open agent loop, but that is desirable for a high-impact policy
assistant. New stages require an explicit contract change.

