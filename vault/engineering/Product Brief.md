---
id: eng-product-brief
network: engineering
note_type: product
status: active
last_updated: 2026-07-30
tags:
  - network/engineering
  - product
related:
  - "[[UI and Content Design]]"
  - "[[System Architecture]]"
---

# Product brief

## Problem

Singapore housing rules are conditional, interconnected, and time-sensitive.
People need a quick way to discover which rules may affect a situation, why
they matter, and where the official rule can be checked.

## MVP outcome

HOMIE accepts a free-text question and optional structured situation facts. It
searches a curated local policy vault, identifies relevant restrictions,
explains them in plain language with citations, and reviews its own claims
against the retrieved evidence.

## Supported question families

- Applying for a new HDB flat, including BTO
- Holding an HDB flat and acquiring private residential property
- Minimum occupation period and private-property restrictions
- Inheriting or retaining an HDB flat after a death
- Discovering which rules and missing facts affect a scenario

## Product boundaries

- Educational preliminary guidance, not an HDB eligibility decision
- Not legal, conveyancing, tax, financial, or estate advice
- No application submission, identity verification, grant calculation, or
  affordability recommendation
- No user accounts, scenario persistence, analytics, or cloud model calls
- The official HDB Flat Eligibility process and relevant agencies remain the
  source of a binding or case-specific outcome

## Success criteria

1. A user can describe a situation in under two minutes.
2. Every material policy claim points to retrieved, dated vault evidence.
3. Missing or uncertain facts are visible and never assumed favourably.
4. Conflicting, stale, or inadequate evidence produces `needs_review`.
5. The app still starts when Ollama or model download is unavailable, using a
   clearly labelled evidence-only mode.
6. The question and situation remain local and are not persisted or logged.

