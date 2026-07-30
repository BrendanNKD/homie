# Product and Scope

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../architecture/System Architecture]], [[../architecture/Data Architecture]], [[../architecture/UI and Design System]], [[../quality/Quality and Testing]]

## Outcome
Give one authenticated owner a private subscription manager whose graph and projections populate entirely from persisted PostgreSQL subscriptions and effective-dated prices.

## Product areas
1. **Login** — one configured account, generic failure, abuse throttling, and logout.
2. **Spending overview** — current recurring monthly commitment, annual projection, and six derived monthly-equivalent bars.
3. **Subscription management** — empty state, cards, accessible add/edit/price/end/remove flows, and persisted refresh.

## Runtime behavior
Unauthenticated access redirects to `/login`. Authenticated reads and all mutations execute server-side after session verification and validation. Empty data produces an honest empty state and zero graph/totals—never fictional fallback arrays. A database failure renders a sanitized unavailable state.

## Exclusions
Signup, reset, customer auth server, multiple users, tenant administration, payment integrations, reminders, notifications, currency conversion, and inferred ownership are out of scope. A second account requires ownership and authorization redesign.

Canonical specification: `docs/product-spec-authenticated-management.md`.
