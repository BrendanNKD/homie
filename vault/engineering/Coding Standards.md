---
id: eng-coding-standards
network: engineering
note_type: standard
status: active
last_updated: 2026-07-30
tags:
  - network/engineering
  - standards
related:
  - "[[Feature Implementation Playbook]]"
  - "[[Security and Threat Model]]"
---

# Coding standards

## TypeScript

- Strict mode; avoid `any` and unsafe type assertions.
- Validate unknown values at I/O boundaries with Zod.
- Prefer discriminated unions for state and result variants.
- Keep server-only modules under `src/lib` and mark sensitive entry points with
  `server-only`.
- Functions should be small, named for behaviour, and return explicit errors.

## Next.js and React

- Route handlers stay thin; orchestration belongs in server libraries.
- Client components are limited to interactive UI boundaries.
- Do not send vault filesystem paths, prompts, or internal error details to the
  client.
- Use semantic HTML before ARIA and retain visible keyboard focus.
- Avoid effects for derived state and avoid hidden global mutable UI state.

## Error handling

- Every Ollama call uses an abort timeout.
- Log only safe operational codes and request IDs; never log request bodies.
- User messages are actionable and do not expose stack traces.
- Degraded mode is a first-class result, not an unhandled exception.

## Policy content

- Policy facts live in the domain vault, not UI copy or prompts.
- A changed fact includes a source and date update.
- New note links stay within their knowledge network.
- Short excerpts are preferred over copied pages.

## Comments and naming

Use clear domain names such as `EvidenceChunk`, `Restriction`, and
`ReviewResult`. Comments explain policy or security reasoning, not syntax.

