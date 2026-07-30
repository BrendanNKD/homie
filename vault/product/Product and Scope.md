# Product and Scope

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../architecture/System Architecture]], [[../architecture/UI and Design System]], [[../quality/Quality and Testing]]

## Product intent
Subtrack helps an individual understand recurring personal spending, upcoming renewals, and reminder readiness from one no-login dashboard. Every record is fictional and the application is a public demonstration, not a durable financial system.

## MVP capabilities
- **FR-1:** Monthly spend, annual forecast, active-plan count, and review opportunity.
- **FR-2:** Six-month visual trend and category allocation.
- **FR-3:** Subscription inventory with cadence, price, category, payment label, status, and renewal date.
- **FR-4:** Chronological renewal rail and demo reminder status.
- **FR-5:** Search, category filter, no-results recovery, and validated in-memory add flow.
- **FR-6:** Accessible responsive experience from 360px through desktop.

## Explicit exclusions
Login, account creation, database, API, browser persistence, real reminders, email/push delivery, payment integrations, bank syncing, cancellation, multi-user tenancy, analytics, and currency conversion.

## Data classification
All bundled records, names, prices, payment suffixes, dates, and user identity labels are fictional demo data. The application collects and transmits no personal data.

## Acceptance source
Canonical requirements: `docs/product-spec.md`. Design acceptance: `docs/design-spec.md`. QA traceability: `docs/test-plan.md` and `docs/qa-report.md`.
