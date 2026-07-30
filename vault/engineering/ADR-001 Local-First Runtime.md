---
id: adr-001
network: engineering
note_type: adr
status: accepted
last_updated: 2026-07-30
tags:
  - network/engineering
  - adr
related:
  - "[[System Architecture]]"
  - "[[Operations and Docker]]"
---

# ADR-001: Local-first runtime

## Decision

Run the web application, policy corpus, generation model, and embedding model
locally. Docker Compose is the reference runtime. Do not send scenario data to
hosted model or analytics services.

## Consequences

Privacy and offline resilience improve, while users must provide enough RAM,
disk, and initial model-download time. Model output quality and speed vary by
hardware, so evidence-only fallback is required.

