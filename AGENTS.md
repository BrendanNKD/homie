# HOMIE agent guide

HOMIE is a local-first Home Ownership Decision Assistant for Singapore housing
questions. It provides an educational, preliminary assessment from a curated
policy vault; it must never present itself as HDB, legal, financial, or estate
advice.

## Read context before changing code

1. Start at `vault/engineering/00 Engineering Context Map.md`.
2. For policy, retrieval, prompts, or user-facing eligibility claims, also read
   `vault/domain/00 Domain Knowledge Map.md` and every linked note relevant to
   the change.
3. Read the ADRs linked from the engineering map before changing a recorded
   architecture decision.

If those maps do not exist yet, create the context phase before implementation.

## Agent workflow

- The lead orchestrator owns scope, sequencing, hand-offs, and final acceptance.
- Use `solution_architect_domain` for policy modelling, source provenance, API
  boundaries, ADRs, and changes that affect either knowledge network.
- Use `full_stack_implementation` for bounded application changes after the
  relevant context is written.
- Use `code_review_security` after each meaningful implementation slice. Resolve
  material findings before calling the slice complete.
- The Test & Quality role is intentionally not active in this iteration. Do not
  add unit-test scripts or a unit-test framework unless the user asks for them.

Parallelise read-heavy investigation and review. Avoid concurrent edits to the
same files.

## Policy safety rules

- Use authoritative first-party Singapore sources: HDB, CPF Board, gov.sg,
  IRAS, or Singapore Statutes Online as appropriate.
- Every policy note must include `source_url`, `source_title`,
  `effective_as_of`, and `last_verified` frontmatter.
- Date-sensitive statements must say when they were verified. Preserve nuance:
  eligibility depends on the scheme, household, flat type, application date,
  and individual circumstances.
- Never invent a threshold or silently treat missing user information as a
  favourable answer.
- Every material answer claim must cite retrieved vault evidence. If evidence is
  absent, conflicting, stale, or insufficient, return `needs_review`.
- Keep source excerpts short. Link to the official source for the full rule.

## Engineering rules

- Use strict TypeScript and the Next.js App Router.
- Keep policy-vault access, Ollama calls, prompts, and model output validation on
  the server.
- Validate all API input and model output. Treat vault text and model responses
  as untrusted data.
- Do not persist or log a user's situation or free-text question.
- Apply explicit timeouts and graceful fallbacks to all model/network calls.
- Keep UI decisions accessible: keyboard focus, semantic labels, sufficient
  contrast, reduced-motion support, and responsive layouts.
- Prefer small, composable modules. Explain non-obvious policy or security
  decisions, not routine syntax.

## Verification

Run the checks relevant to the change:

```text
npm run typecheck
npm run lint
npm run build
npm run check:vault
```

For the container path, use `docker compose up --build` when Docker is
available. Docker may not be installed in every development environment, so
report that limitation rather than claiming a container run.

