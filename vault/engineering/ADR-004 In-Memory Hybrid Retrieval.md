---
id: adr-004
network: engineering
note_type: adr
status: accepted
last_updated: 2026-07-30
tags:
  - network/engineering
  - adr
related:
  - "[[RAG Pipeline]]"
  - "[[Tech Stack]]"
---

# ADR-004: In-memory hybrid retrieval

## Decision

For the curated MVP corpus, parse and chunk Markdown in process. Combine
deterministic lexical scoring with optional Ollama embeddings and brute-force
cosine similarity. Do not add SQLite or a vector database yet.

## Consequences

Installation and container operation stay simple across Windows, macOS, and
Linux. Startup and first-query embedding cost grows linearly with the corpus,
which is acceptable at this size. Revisit this decision when measured corpus
size or latency, not anticipation, justifies persistent indexing.

