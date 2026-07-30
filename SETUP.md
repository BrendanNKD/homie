# HOMIE local setup

HOMIE is a local-first Home Ownership Decision Assistant for Singapore housing
questions. It combines a curated Obsidian policy vault with an explicit
retrieval, domain-analysis, explanation, and evidence-review pipeline.

## What runs

Docker Compose starts:

- `web` — the Next.js application on `http://localhost:3000`
- `ollama` — local inference and embeddings
- `model-init` — a one-shot bootstrap that pulls `qwen3:4b` and
  `qwen3-embedding:0.6b`

The initial download is several gigabytes. The web app does not wait for the
download to finish: it starts in evidence-only mode and upgrades to the full
local-model pipeline when both models are available.

## Requirements

- Docker Desktop with Compose v2
- At least 8 GB RAM; 16 GB is more comfortable for local inference
- Several gigabytes of free disk for images and models

## Start with Docker

Copy the environment template if you want to customise ports or models:

```powershell
Copy-Item .env.example .env
```

Then start the stack:

```powershell
docker compose up --build
```

Open `http://localhost:3000`. In another terminal, inspect model-download
progress or health:

```powershell
docker compose logs -f model-init
Invoke-RestMethod http://localhost:3000/api/health
```

Compose binds both published ports to `127.0.0.1`, mounts the policy vault
read-only, runs the web process as a non-root user, and keeps Ollama models in a
named volume.

## Run without Docker

Node.js 22 or newer is required.

```powershell
npm ci
ollama serve
ollama pull qwen3:4b
ollama pull qwen3-embedding:0.6b
npm run dev
```

If Ollama is absent, `npm run dev` still works and assessments safely return
retrieved sources with a `needs_review` outcome.

## Open the Obsidian vault

Open the `vault` directory as a vault in Obsidian. It contains two deliberately
isolated knowledge networks:

- `Domain Knowledge Network.canvas` — BTO, HFE, eligibility, income, MOP,
  private-property, and inheritance relationships
- `Engineering Knowledge Network.canvas` — product, architecture, API, RAG,
  coding, operations, and security context

Start at:

- `vault/domain/00 Domain Knowledge Map.md`
- `vault/engineering/00 Engineering Context Map.md`

The validator rejects cross-network wiki links. Only published
`note_type: policy_rule` notes under `vault/domain` enter retrieval; maps,
guidance, and engineering context can never appear as answer evidence.

## Codex roles

Project-scoped custom agents live under `.codex/agents`:

- `lead_orchestrator`
- `solution_architect_domain`
- `full_stack_implementation`
- `code_review_security`

The Test & Quality role and unit-test tooling are intentionally inactive for
this iteration. Durable workflow and policy-safety instructions live in
`AGENTS.md`.

## Verification commands

```powershell
npm run check:vault
npm run typecheck
npm run lint
npm run build
```

There is intentionally no unit-test script in this iteration.

## API

`POST /api/assess` accepts a question plus structured situation facts. See
`vault/engineering/Assessment API.md` for the complete request and response
contract.

`GET /api/health` reports the independent state of the policy vault, Ollama, and
both configured models. A healthy vault with unavailable models returns a
degraded service state and HTTP 200.

## Privacy and scope

HOMIE has no accounts, user database, analytics SDK, or cloud model integration.
It does not persist or intentionally log questions or situation details. Do not
enter NRICs, addresses, financial-account information, or documents.

Answers are dated educational guidance, not official HDB eligibility decisions
or legal, financial, tax, conveyancing, or estate advice. Check every cited
official source before acting.
