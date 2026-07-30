---
id: adr-003
network: engineering
note_type: adr
status: accepted
last_updated: 2026-07-30
tags:
  - network/engineering
  - adr
related:
  - "[[System Architecture]]"
---

# ADR-003: Two isolated knowledge networks

## Decision

Keep domain policy and engineering context inside one Obsidian vault but in
separate folders, tags, maps, and canvases. Wiki links must remain inside their
own network. Runtime retrieval admits only published domain notes with
`note_type: policy_rule`.

## Consequences

The policy graph stays useful to the decision assistant and the engineering
graph stays useful to Codex without accidental retrieval contamination. Shared
ideas are referenced by plain paths or IDs rather than cross-network wiki links.
