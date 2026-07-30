# UI/UX design specification

## Direction
A calm personal-finance workspace: warm off-white canvas, ink navigation, crisp white cards, and a vivid chartreuse accent. Typography uses a geometric display face with a neutral sans fallback. Dense financial information is balanced by whitespace and plain-language cues.

## Information architecture
1. Persistent desktop sidebar / compact mobile header.
2. Greeting and primary “Add subscription” action.
3. Four KPI cards.
4. Spending trend and category allocation.
5. Subscription inventory with search/filter.
6. Upcoming renewal/reminder rail.

## Interaction design
- Search updates immediately; category filter is explicit and reversible.
- “Add subscription” opens a modal with a short validated form and clear cancel/save actions.
- A success announcement confirms additions.
- Demo reminder controls are disabled and labeled to avoid implying real delivery.

## Accessibility
Semantic landmarks and headings; labeled controls; native dialog; keyboard-visible focus; 44px mobile targets; text equivalents for visual bars; color is not the only status cue; reduced-motion support; table collapses to cards on narrow screens.

## Responsive behavior
At ≤1100px the right rail moves below content. At ≤760px the sidebar becomes a header, KPIs form two columns, table rows become labeled cards, and modal actions stack. At ≤480px all metric cards use one column.
