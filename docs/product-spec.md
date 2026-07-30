# Subtrack MVP product specification

Version: 1.0 — 2026-07-30

## Intake
**Problem:** Personal subscriptions are scattered, making recurring spend and renewals hard to understand.
**User:** An individual who wants a quick overview without creating an account.
**Outcome:** See current recurring spend, upcoming renewals, and reminder status from one polished dashboard.

## Scope
- **FR-1 Dashboard summary:** Show monthly recurring spend, annualized spend, active count, and savings opportunity from dummy subscription data.
- **FR-2 Spending insight:** Show six months of spending and category allocation.
- **FR-3 Renewals:** Show subscriptions with price, billing cadence, category, payment source, status, and next renewal.
- **FR-4 Reminders:** Show upcoming charges ordered by date and reminder state.
- **FR-5 Demo interaction:** Search/filter subscriptions and add a temporary subscription through a validated modal.
- **FR-6 Responsive UX:** Core content works at 360px width and desktop sizes.

## Acceptance criteria
1. Given the dashboard loads, summary values and charts are populated with internally consistent dummy data.
2. Given a user searches or filters, the visible table updates and offers a clear no-results recovery.
3. Given valid add-subscription input, submitting closes the dialog, adds the row, and updates summary totals; refresh may reset it.
4. Given invalid or incomplete input, submission is blocked and accessible field errors are shown.
5. Upcoming renewals are date-ordered and identify due timing and reminder state.
6. Keyboard focus is visible, dialog behavior is accessible, contrast is readable, and reduced motion is respected.
7. `typecheck`, `lint`, and production `build` pass.

## Non-functional requirements
- NFR-1: No login, persistence, API, cookies, tracking, or personal-data collection.
- NFR-2: Initial page is statically deployable to Vercel.
- NFR-3: Security headers are configured; dependencies must have no known high/critical production audit finding.
- NFR-4: Modern evergreen browser support.

## Exclusions
Authentication, real reminders, email/push notifications, payment integrations, account syncing, CRUD persistence, multi-currency conversion, and backend services.

## Assumptions
USD demo currency; browser locale formats dates; all displayed records are fictional; reminder controls communicate demo-only behavior.

## Traceability
Source: owner request in Engineering session on 2026-07-30. Architecture: `architecture.md`; design: `design-spec.md`; security: `security.md`; QA: `test-plan.md`.
