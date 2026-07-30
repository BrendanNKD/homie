# System Architecture

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[Technology Stack]], [[Components and Data Flow]], [[Security and Privacy]], [[../operations/Deployment and Operations]]

## Context
**Actor:** Anonymous demo visitor using an evergreen browser.
**System:** Public Subtrack web dashboard.
**External systems:** Vercel serves the production artifact. No application-time API, identity provider, database, notification service, analytics endpoint, or payment platform exists.

## Container view
1. **Next.js App Router application** — produces a statically prerendered `/` route and response metadata/headers.
2. **React client dashboard** — owns all interactive state and derived calculations after hydration.
3. **CSS design system** — owns visual tokens, layout, responsive transformations, focus states, and reduced-motion behavior.
4. **Playwright suite** — release-time browser validation only; not part of runtime.

## Runtime boundary
```mermaid
sequenceDiagram
  participant B as Browser
  participant V as Vercel Edge/CDN
  participant P as Static Next.js Page
  B->>V: GET /
  V-->>B: HTML + JS + CSS + hardening headers
  B->>P: Hydrate dashboard
  P->>P: Initialize fictional records in memory
  B->>P: Search/filter/add demo item
  P->>P: Validate and derive totals
  P-->>B: Render updated local view
```

## Quality attributes
- **Privacy:** no collected or durable user data.
- **Performance:** static route, no remote data waterfall, no image/font dependency.
- **Availability:** limited to Vercel static delivery; no stateful service failure modes.
- **Accessibility:** semantic landmarks, native controls/dialog, live region, responsive table, visible focus.
- **Maintainability:** strict typed model, one primary bounded client component, centralized tokens, executable acceptance tests.

## Failure modes
Invalid input remains in the modal with field-level errors. Empty filtering provides recovery. Refresh resets additions by design. JavaScript-disabled interaction is unsupported for the MVP.

Canonical assessment: `docs/architecture.md`.
