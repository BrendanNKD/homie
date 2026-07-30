---
id: eng-tech-stack
network: engineering
note_type: reference
status: active
last_updated: 2026-07-30
tags:
  - network/engineering
  - tech-stack
related:
  - "[[System Architecture]]"
  - "[[Operations and Docker]]"
---

# Tech stack

| Concern | Choice | Rationale |
| --- | --- | --- |
| Web | Next.js 16 App Router | One TypeScript codebase for accessible UI and server-only RAG routes |
| Runtime | Node.js 22 container | Stable container target supported by the selected Next.js release |
| UI | React 19 and authored CSS | Small dependency surface and precise responsive/accessibility control |
| Validation | Zod | Runtime validation for browser and model boundaries |
| Vault metadata | gray-matter | Reads YAML frontmatter and Markdown content |
| Generation | Ollama `qwen3:4b` | Practical local model with structured-output support |
| Embeddings | Ollama `qwen3-embedding:0.6b` | Compact local semantic-retrieval model |
| Retrieval | In-process hybrid search | Sufficient for a curated MVP vault and simple to operate |
| Packaging | Docker Compose | Reproducible web, Ollama, and idempotent model bootstrap |

Versions are pinned in `package-lock.json` and container tags where practical.
Framework upgrades require a successful typecheck, lint, production build, and
manual API smoke check.

## Explicitly not selected

- No LangChain or agent framework: the four stages are short, auditable
  TypeScript functions.
- No vector database: the expected corpus is small and read-only.
- No hosted LLM or telemetry SDK: the privacy promise is local-first.
- No unit-test framework in this iteration, per project scope.

