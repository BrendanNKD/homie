# Authenticated management design specification

Date: 2026-07-30
Status: Approved by product design before implementation

## Login
Centered warm-canvas card with Subtrack mark, “Welcome back” heading, labeled username/password inputs, visible submit focus, pending state, and one generic inline error announced with `role=alert`. No password hint, registration, reset link, or credential echo.

## Authenticated header
Keep brand and data status. Add owner label, “Add subscription” primary action, and “Sign out” secondary action. Signing out returns to login.

## Empty state
Preserve spending section with `$0.00` current monthly and annual commitments plus six zero bars. Subscription section shows “No subscriptions yet,” explanatory copy, and an Add action. Never substitute examples.

## Create/edit interaction
Use an accessible dialog with heading, close button, labeled fields, cadence select, dates, currency, price, color, and Save/Cancel. Initial focus enters the first field; Escape/Cancel closes; validation summary and field errors are associated. Pending state disables duplicate submission.

Editing preloads metadata/current price. A changed price requires an effective date and is described as a history entry. Do not rewrite older history silently.

## Removal
A separate destructive “Remove” action opens confirmation naming the subscription and explaining that price history is deleted. Cancel is default-safe; confirm uses destructive styling. Focus returns logically.

## Dashboard language
Rename “This month” to “Monthly commitment,” “Total spending” to “Annual commitment,” and graph label to “Recurring commitment trend.” Cards retain start age, current price, cadence, and history.

## Responsive/accessibility
At 390px, actions stack, dialogs fit without horizontal scroll, cards are single-column, and chart remains readable. Desktop retains hierarchy. Use semantic form/dialog/button elements, visible focus, 44px targets where practical, contrast, no color-only meaning, and reduced-motion compliance.
