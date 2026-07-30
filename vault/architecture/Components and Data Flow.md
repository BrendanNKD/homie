# Components and Data Flow

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[System Architecture]], [[Technology Stack]], [[UI and Design System]], [[Security and Privacy]]

## Source map
- `src/app/layout.tsx` — document language, metadata, description, viewport, theme color, global CSS import.
- `src/app/page.tsx` — server entry rendering the dashboard.
- `src/components/subscription-dashboard.tsx` — typed subscription model, seed data, derived selectors, icons, forms, table, charts, renewal rail.
- `src/app/globals.css` — all visual tokens, component states, desktop/mobile layouts, reduced-motion rules.
- `next.config.ts` — production hardening headers and Next.js configuration.

## Domain model
`Subscription` contains: stable id, service name and initials, presentation color, price, monthly/annual cycle, category, ISO renewal date, fictional payment label, and optional review flag.

## State and calculations
- `subscriptions`: seed plus temporary additions.
- `query` and `category`: filter state.
- `form` and `errors`: controlled modal state.
- `announcement`: accessible success message.
- `monthlyEquivalent`: monthly price or annual price divided by 12.
- `monthlySpend`: sum of monthly equivalents.
- `annualSpend`: monthly spend multiplied by 12.
- `reviewSavings`: monthly equivalent of review-flagged plans.
- `filtered`, `upcoming`, `allocations`: memoized derived views.

## Add interaction
```mermaid
flowchart TD
  A[Open native dialog] --> B[Controlled form]
  B --> C{Validate}
  C -->|Invalid| D[Field errors + aria-invalid]
  D --> B
  C -->|Valid| E[Create typed demo record]
  E --> F[Prepend to in-memory list]
  F --> G[Recalculate totals and allocation]
  G --> H[Close dialog + live announcement]
```

## Non-persistence contract
No local storage, cookie, network request, API route, or server action participates. A refresh intentionally restores seed records.
