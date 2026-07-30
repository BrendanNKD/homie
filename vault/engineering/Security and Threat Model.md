---
id: eng-security
network: engineering
note_type: security
status: active
last_updated: 2026-07-30
tags:
  - network/engineering
  - security
  - privacy
related:
  - "[[System Architecture]]"
  - "[[RAG Pipeline]]"
  - "[[Operations and Docker]]"
---

# Security and threat model

## Protected assets

- A user's housing situation and free-text question
- Integrity and provenance of policy evidence
- Host resources consumed by local model inference
- The boundary between browser, Next.js, vault, and Ollama

## Main threats and controls

| Threat | Control |
| --- | --- |
| Prompt injection in question or vault | Fixed system rules, delimited evidence, schema validation, citation allowlist |
| Unsupported or hallucinated rule | Retrieved-evidence IDs, deterministic coverage review, uncertain outcome on failure |
| Oversized or repeated requests | Small body/field limits, one local assessment by default, HTTP 429 when busy, and bounded stage/overall timeouts |
| Private-data leakage | No persistence, analytics, cloud APIs, request-body logs, or raw prompts in responses |
| Malicious URL/frontmatter | Strict metadata schema and official HTTPS hostname allowlist |
| Engineering notes leaking into answers | Network/status filter plus vault validation |
| Ollama exposed to the LAN | Compose loopback binding and internal service URL |
| Container privilege misuse | Non-root web user, read-only vault, dropped capabilities, no-new-privileges |
| Stale policy causing harm | Verification metadata, source precedence, stale/conflict forces review |
| Model or service outage | Evidence-only mode; never silently downgrade to an uncited answer |

## Review checklist

- Trace input from route to every prompt.
- Confirm untrusted strings cannot select files, URLs, models, or hostnames.
- Confirm returned citation IDs were retrieved for this request.
- Confirm no favourable output survives reviewer failure.
- Confirm errors and trace data do not reveal prompts or local paths.
- Confirm Compose ports bind to `127.0.0.1` and the web container runs non-root.

## Residual risk

Official policy can change between verification dates, and inheritance or
ownership cases can require individual legal/HDB assessment. HOMIE must keep its
scope notice visible and route ambiguous or high-impact cases to official help.
