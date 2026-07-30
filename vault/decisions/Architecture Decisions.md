# Architecture Decisions

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../architecture/System Architecture]], [[../architecture/Technology Stack]], [[../architecture/Security and Privacy]], [[../operations/Deployment and Operations]]

## ADR-001 — Frontend-only static MVP
**Status:** Accepted. **Decision:** Use a statically prerendered Next.js page with client-local state. **Why:** Meets the no-login/dummy-data requirement with minimal privacy and operational exposure. **Revisit when:** Any durable user data or cross-device experience is approved.

## ADR-002 — No persistence, including local storage
**Status:** Accepted. **Decision:** Demo additions reset on refresh. **Why:** Avoids implying durable reminders and eliminates stale/untrusted browser state. **Revisit when:** A product requirement explicitly defines storage, retention, deletion, and identity.

## ADR-003 — Native charts and icons
**Status:** Accepted. **Decision:** Use CSS, conic gradients, and inline SVG rather than chart/icon libraries. **Why:** Smaller runtime graph, sufficient MVP visualization, reduced supply-chain surface. **Revisit when:** Advanced chart interaction or large visualization scope justifies a maintained library.

## ADR-004 — Next.js security headers
**Status:** Accepted with residual risk. **Decision:** Apply CSP and standard hardening headers globally. Inline style/script allowances remain for framework compatibility. **Revisit when:** A nonce-based dynamic rendering model or external resource is introduced.

## ADR-005 — Playwright desktop/mobile release matrix
**Status:** Accepted. **Decision:** Browser-level tests cover critical interactions, responsiveness, and response headers in Chromium profiles. **Why:** The MVP is primarily an integrated UI. **Revisit when:** Browser support expands or domain logic warrants isolated unit tests.

## ADR-006 — Obsidian as repository-local architecture graph
**Status:** Accepted. **Decision:** Keep linked Markdown notes and a central Canvas under `vault/`. **Why:** Gives engineers and owners a navigable, reviewable model next to source and evidence. Code and accepted specs remain higher authority than the graph.
