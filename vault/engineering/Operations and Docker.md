---
id: eng-operations
network: engineering
note_type: operations
status: active
last_updated: 2026-07-30
tags:
  - network/engineering
  - docker
  - ollama
related:
  - "[[System Architecture]]"
  - "[[Tech Stack]]"
  - "[[Security and Threat Model]]"
---

# Operations and Docker

## Services

- `web`: production Next.js standalone server on `127.0.0.1:3000`
- `ollama`: local inference API with persistent model storage
- `model-init`: idempotently pulls the configured chat and embedding models,
  then exits

The web service starts independently of Ollama and model downloads. This keeps
the UI, health route, and lexical/evidence-only mode available when Ollama
cannot start or a download fails. The `model-init` service still waits for
Ollama health before pulling models.

## Defaults

```text
OLLAMA_CHAT_MODEL=qwen3:4b
OLLAMA_EMBED_MODEL=qwen3-embedding:0.6b
OLLAMA_REQUEST_TIMEOUT_MS=45000
POLICY_VAULT_PATH=/app/vault
```

Model storage is a named Docker volume. The policy vault is a read-only bind
mount so edits made in Obsidian are visible after the server corpus cache
refreshes or the web container restarts.

## Local workflow

```text
cp .env.example .env
docker compose up --build
open http://localhost:3000
```

Initial model pulls are several gigabytes and can take time. `docker compose
logs -f model-init` shows progress. CPU inference works but may be slow; Ollama
can use a supported local GPU without changing application code.

## Health and failure

`GET /api/health` distinguishes web readiness, vault readiness, Ollama
availability, and model availability. Missing Ollama or models is degraded, not
a failed web health state. An invalid or empty policy vault is a readiness
failure because uncited answers are forbidden.
