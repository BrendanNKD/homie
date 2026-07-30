# Product and Scope

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../architecture/System Architecture]], [[../architecture/Data Architecture]], [[../architecture/UI and Design System]], [[../quality/Quality and Testing]]

## Outcome
Give an anonymous demo visitor a calm, read-only view of recurring subscription costs backed by fictional PostgreSQL records.

## Exactly two product areas
1. **Spending overview** — current calendar-month charges, all recorded charges, and a six-month monthly-charge graph.
2. **Subscription information** — cards showing service, start date, subscribed duration, current price/cadence, current-price effective date, and previous prices when present.

## Runtime behavior
Data comes from PostgreSQL through the Next.js server. A database failure renders a generic unavailable state rather than stale or embedded fallback data.

## Exclusions
Login, tenant ownership, create/edit/delete UI, reminders, renewals calendar, payment integrations, notifications, analytics, currency conversion, and real personal data.

Canonical specification: `docs/product-spec.md`.
