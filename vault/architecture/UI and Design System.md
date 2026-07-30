# UI and Design System

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../product/Product and Scope]], [[Components and Data Flow]], [[../quality/Quality and Testing]]

## Information architecture
1. **Login** — compact labeled credentials form, generic alert, pending state, and no account-enumeration detail.
2. **Owner header** — private-manager context and logout.
3. **The money picture** — current recurring commitment, annual projection, and six monthly bars derived from persisted prices.
4. **Subscription management** — honest empty state or cards with add, edit/price, end, and remove actions.

## Interaction states
Dialogs are semantic and labeled; destructive removal requires explicit confirmation. Forms expose field-level server validation, preserve pending state, and refresh from persisted data after success. Empty and unavailable states never synthesize subscriptions.

## Visual language
Warm off-white canvas, white elevated cards, near-black ink, chartreuse current-month emphasis, violet current bar, and per-subscription accent colors. Georgia provides editorial display hierarchy while system sans-serif handles forms and compact metadata.

## Responsive model
Desktop uses stacked totals beside the chart and a two-column card grid. Below 900px the panel stacks; below 680px totals/cards/forms become single-column and chart labels simplify. Mobile Chromium verifies no horizontal overflow.

## Accessibility
Semantic `main`, labeled regions/forms/dialogs, heading hierarchy, chart text equivalents, keyboard controls, focus-visible treatment, alerts/status feedback, high contrast, and reduced-motion handling are release requirements.
