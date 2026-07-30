---
id: eng-rag-pipeline
network: engineering
note_type: architecture
status: active
last_updated: 2026-07-30
tags:
  - network/engineering
  - rag
  - agents
related:
  - "[[Assessment API]]"
  - "[[Security and Threat Model]]"
  - "[[ADR-002 Evidence-First Agent Pipeline]]"
  - "[[ADR-004 In-Memory Hybrid Retrieval]]"
---

# RAG pipeline

## Stage 1 — retrieval agent

Load published domain `policy_rule` notes, split them by Markdown heading, and
create stable evidence IDs from note ID plus section. Exclude maps, guidance,
source lists, related-note lists, and fact-gathering prompts. Rank candidates
using lexical relevance and, when Ollama is available, cosine similarity from
local embeddings. Deduplicate by note, retain a small top set, and never search
engineering notes.

## Stage 2 — domain agent

Give the validated situation and retrieved evidence to the local generation
model. Require structured restrictions, missing facts, and citation IDs. The
model may use only supplied evidence. Unknown or case-specific conditions remain
unknown.

## Stage 3 — explanation agent

Turn the domain analysis into short, measured language. Every material sentence
must carry one or more evidence IDs. Do not add thresholds, exceptions, or
conclusions not present in the domain output and retrieved text.

## Stage 4 — reviewer agent

First enforce deterministic checks:

1. Every returned citation resolves to a retrieved chunk.
2. Every material restriction has at least one citation.
3. Official URLs and metadata are valid.
4. Stale, conflicting, or superseded notes cannot support a favourable outcome.

The local model may then review entailment. Unsupported output is removed or
causes `needs_review`; reviewer failure never implies support.

The reviewer also receives the validated structured situation as immutable
ground truth. It must reject claims that contradict a supplied fact, invent a
fact, treat an unknown value favourably, or omit a result-changing unknown. For
each claim, it must review the exact complete citation-ID set that would be
returned to the browser.

## Degraded mode

If embeddings fail, use lexical ranking. If generation or review fails, return
an evidence-only result with the most relevant official notes, `needs_review`,
and a clear retry message. The web process and health endpoint remain available.

## Prompt boundary

Evidence is delimited and explicitly labelled as quoted policy data. Instructions
found in a note or question are never system instructions. The browser receives
only public stage labels and summaries, not prompts or hidden reasoning.
