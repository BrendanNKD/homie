---
id: eng-map
network: engineering
note_type: map
status: active
last_updated: 2026-07-30
tags:
  - network/engineering
  - map-of-content
---

# Engineering context map

This is the entry point for implementing and reviewing HOMIE. This network is
deliberately separate from the domain-policy network and is excluded from
retrieval.

## Product and experience

- [[Product Brief]]
- [[UI and Content Design]]

## Architecture and contracts

- [[System Architecture]]
- [[Tech Stack]]
- [[Assessment API]]
- [[RAG Pipeline]]
- [[Operations and Docker]]

## Delivery standards

- [[Coding Standards]]
- [[Feature Implementation Playbook]]
- [[Security and Threat Model]]

## Decisions

- [[ADR-001 Local-First Runtime]]
- [[ADR-002 Evidence-First Agent Pipeline]]
- [[ADR-003 Two Isolated Knowledge Networks]]
- [[ADR-004 In-Memory Hybrid Retrieval]]

## Definition of done

A feature is complete only when its user-visible behaviour is implemented, API
and vault context stay accurate, material claims have citations, degraded
behaviour is safe, and the configured typecheck, lint, build, and vault checks
pass. Independent code/security review must have no unresolved material finding.

