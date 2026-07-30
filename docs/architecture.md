# Solution architecture

## Decision
Build a frontend-only Next.js 16 App Router application using React 19, strict TypeScript, and component-scoped plain CSS via a single global design system. Deploy as a Vercel production build.

## Components
- `app/layout.tsx`: metadata and application shell.
- `app/page.tsx`: server entry that renders the dashboard.
- `components/subscription-dashboard.tsx`: interactive client state, derived financial metrics, search/filter, and add dialog.
- `app/globals.css`: tokens, layout, responsive states, accessibility, and print/reduced-motion rules.

## Data flow and trust boundaries
Fictional seed records are imported into client state. Form input is constrained and validated, converted to typed values, and rendered as React text. There are no network calls, server actions, secrets, cookies, storage, or external integrations.

## Alternatives considered
1. **Database/API:** Rejected for MVP—adds privacy, auth, cost, and operations without helping a dummy-data demo.
2. **Local storage:** Rejected—would imply persistence and add stale/untrusted state handling to the demo.
3. **Chart library:** Rejected—CSS/SVG visualization is enough and reduces bundle and supply-chain surface.

## Quality attributes
- Security/privacy: zero collected data and restrictive headers.
- Accessibility: semantic landmarks/table, dialog semantics, labels, focus states, status messages.
- Performance: static shell, no runtime API, no image payload, minimal dependencies.
- Operability: Vercel build only; rollback is previous Vercel deployment/Git commit.

## Failure modes
Invalid form data remains local with field errors. Empty filters show a recovery state. JavaScript-disabled users see the static shell but not interactions; acceptable for this MVP.
