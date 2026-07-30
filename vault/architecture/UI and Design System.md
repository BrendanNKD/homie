# UI and Design System

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../product/Product and Scope]], [[Components and Data Flow]], [[../quality/Quality and Testing]]

## Visual direction
Calm personal finance: warm off-white canvas, charcoal sidebar, white elevated cards, chartreuse primary accent, muted violet/orange/blue category highlights, serif financial/display typography, and neutral system sans-serif utility text.

## Information architecture
1. Desktop sidebar or mobile sticky header.
2. Greeting and primary add action.
3. Four financial KPI cards.
4. Spending trend and category distribution.
5. Searchable/filterable subscription inventory.
6. Upcoming renewal rail and savings insight.

## Core tokens
- Canvas `#f3f0e7`; surface `#fffefa`; ink `#20211d`; accent `#c8f46c`.
- Card radius 20px; controls 9–12px; soft low-opacity shadow.
- Focus uses a 3px violet outline and offset.

## Responsive model
- Above 1220px: four KPIs, primary content plus renewal rail.
- At 1220px: two KPI columns; renewal rail moves below into two columns.
- At 900px: narrower navigation and stacked spending visualizations.
- At 760px: sidebar becomes sticky mobile header; tables become labeled cards.
- At 480px: single KPI column and stacked modal fields/actions.

## Accessibility contract
Semantic landmarks/headings/table, visually hidden labels where needed, native dialog semantics and Escape behavior, input error descriptions, `aria-invalid`, polite live success status, visible keyboard focus, no color-only status, text alternatives for charts, minimum mobile action height, and reduced-motion override.

Canonical design: `docs/design-spec.md`; implementation: `src/app/globals.css`.
