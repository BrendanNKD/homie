# Subtrack Technical Knowledge Map

> [!summary] Central engineering index
> Open `Subtrack Technical Architecture.canvas` for the visual graph. Every technical node links back here and to its implementation evidence.

## Product and boundaries
- [[product/Product and Scope|Product and Scope]] — problem, user, MVP capabilities, exclusions, and requirements.
- [[architecture/System Architecture|System Architecture]] — context, containers, boundaries, quality attributes, and failure modes.
- [[architecture/Technology Stack|Technology Stack]] — exact frameworks, versions, package manager, and rationale.

## Implementation
- [[architecture/Components and Data Flow|Components and Data Flow]] — runtime component map, state, calculations, and interaction flow.
- [[architecture/UI and Design System|UI and Design System]] — information architecture, tokens, responsive breakpoints, accessibility.
- [[architecture/Security and Privacy|Security and Privacy]] — threat model, headers, input handling, dependency posture, residual risks.

## Delivery and evidence
- [[quality/Quality and Testing|Quality and Testing]] — review workflow, automated matrix, defect loop, and latest evidence.
- [[operations/Deployment and Operations|Deployment and Operations]] — Git/Vercel topology, build, observability, rollback, and current deployment state.
- [[decisions/Architecture Decisions|Architecture Decisions]] — accepted decisions, alternatives, consequences, and future triggers.

## Source-of-truth hierarchy
1. Executable repository source and lockfile.
2. Accepted specifications and gate reports under `docs/`.
3. This vault as the navigable technical model.

## Current architecture at a glance
```mermaid
flowchart LR
  V[Visitor browser] --> N[Next.js static page]
  N --> D[React dashboard]
  D --> S[In-memory subscription state]
  S --> M[Derived spend metrics]
  S --> R[Renewal and reminder views]
  S --> F[Search, filter, add-demo flow]
  G[Git feature branch] --> VC[Vercel build]
  VC --> N
```

Last consolidated: 2026-07-30.
