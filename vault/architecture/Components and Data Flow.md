# Components and Data Flow

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[System Architecture]], [[Technology Stack]], [[Data Architecture]], [[UI and Design System]], [[Security and Privacy]]

## Source map
- `src/app/page.tsx` — session-protected dashboard boundary and sanitized database failure.
- `src/app/login/page.tsx` / `src/components/login-form.tsx` — accessible credentials flow with generic errors.
- `src/app/api/auth/[...nextauth]/route.ts` — Auth.js handler.
- `src/lib/auth/*` — constant-path bcrypt verification, JWT options, and database throttle integration.
- `src/app/actions.ts` — authenticated create/update/price/end/remove transactions.
- `src/lib/subscriptions/validation.ts` — bounded Zod schemas and real calendar-date validation.
- `src/lib/db/query-text.ts` — six-month commitments and bounded subscription/history SQL.
- `src/lib/db/queries.ts` — consistent dashboard transaction and typed mapping.
- `src/components/subscription-dashboard.tsx` — graph, cards, empty state, dialogs, pending/error feedback, and logout.
- `database/migrations` — immutable schema/seed/cleanup-and-throttle history.

## Read and write flow
```mermaid
flowchart TD
  R[GET /] --> S{Verified session?}
  S -->|no| L[/login]
  S -->|yes| T[Read transaction]
  T --> A[Six recurring-commitment months]
  T --> C[Subscriptions + bounded prices]
  A --> V[Typed DashboardData]
  C --> V
  V --> U[Authenticated UI]
  U --> F[Server action FormData]
  F --> Z[Session check + Zod validation]
  Z --> X[Parameterized DB transaction]
  X --> I[revalidatePath /]
  T -->|error| E[Generic unavailable state]
```

## Browser contract
The browser receives session cookies and rendered private data, but never database credentials, account IDs for authorization, password hashes, session secrets, raw SQL, or raw database errors. Mutations are server actions and do not trust hidden identity fields.
