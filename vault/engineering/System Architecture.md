---
id: eng-system-architecture
network: engineering
note_type: architecture
status: active
last_updated: 2026-07-30
tags:
  - network/engineering
  - architecture
related:
  - "[[Assessment API]]"
  - "[[RAG Pipeline]]"
  - "[[Operations and Docker]]"
  - "[[Security and Threat Model]]"
---

# System architecture

## Container view

```mermaid
flowchart LR
  Browser["Browser"] -->|POST /api/assess| Web["Next.js web"]
  Web --> Vault["Read-only Obsidian vault"]
  Web -->|internal HTTP| Ollama["Ollama"]
  Init["model-init"] -->|pull models| Ollama
  Web -. evidence-only fallback .-> Browser
```

Only the Next.js web container is exposed on loopback. Ollama is reachable from
the Compose network and optionally loopback for local diagnostics. The app has
no cloud dependency and no user database.

## Server modules

```text
src/lib/contracts      shared validated request/response schemas
src/lib/vault          note discovery, metadata validation, Markdown chunking
src/lib/retrieval      lexical search, optional embeddings, score fusion
src/lib/ollama         timeout-bounded Ollama HTTP client
src/lib/pipeline       retrieval/domain/explanation/reviewer orchestration
src/lib/policy         conservative deterministic checks and safe fallbacks
src/app/api            thin HTTP route handlers
src/components         accessible client UI
```

## Trust boundaries

1. Browser input is untrusted and validated before use.
2. Vault text is curated but still treated as untrusted prompt data.
3. Model output is untrusted and accepted only through strict schemas.
4. A citation identifier must resolve to retrieved evidence before it can be
   returned to the browser.
5. External source links are data; only `https` links to an allowlisted official
   hostname are exposed.

## Runtime invariants

- Engineering notes never enter the retrieval corpus.
- Only domain notes with `status: published` and `note_type: policy_rule`
  enter the evidence corpus.
- No request body is persisted or written to application logs.
- Model failure cannot turn an uncertain result into a favourable result.
- Reviewer failure forces `needs_review`.
- API output contains summaries and evidence, never prompts or chain-of-thought.
