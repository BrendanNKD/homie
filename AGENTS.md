# Subtrack engineering guide

Subtrack is a no-login, dummy-data subscription management MVP.

## Stack and boundaries
- Next.js App Router, strict TypeScript, React, and plain CSS.
- Keep the demo frontend-only. Do not add authentication, a database, analytics, or external APIs.
- Dummy data lives in the client bundle; user-added demo rows are in-memory and reset on refresh.

## Engineering rules
- Keep components semantic, keyboard accessible, responsive, and reduced-motion aware.
- Do not introduce secrets or environment variables.
- Validate form fields in the browser and never render user input as HTML.
- Run `npm run typecheck`, `npm run lint`, and `npm run build` before handoff.
