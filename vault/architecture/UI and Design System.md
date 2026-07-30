# UI and Design System

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../product/Product and Scope]], [[Components and Data Flow]], [[../quality/Quality and Testing]]

## Information architecture
Only two numbered product regions are visible:
1. **The money picture** — current-month and all-time totals plus six monthly bars.
2. **What you’re keeping** — active subscription cards with age, current price, and historical prices.

There is no sidebar, modal, search, reminder rail, table, add action, settings, or profile simulation.

## Visual language
Warm off-white canvas, white elevated cards, near-black ink, chartreuse current-month emphasis, violet current bar, and each service’s accent strip/mark. Georgia provides editorial display hierarchy while system sans-serif handles compact metadata.

## Responsive model
Desktop uses stacked totals beside the chart and a two-column card grid. Below 900px the spending panel stacks; below 680px totals/cards become single-column and chart labels simplify. Pixel 7 E2E verifies no horizontal overflow.

## Accessibility
Semantic `main`, labeled regions, heading hierarchy, meaningful chart aria-label, text equivalents for prices, high-contrast content, and reduced-motion handling. There are intentionally no interactive controls beyond the brand anchor.
