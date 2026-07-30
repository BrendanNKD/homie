# Components and Data Flow

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[System Architecture]], [[Technology Stack]], [[Data Architecture]], [[UI and Design System]], [[Security and Privacy]]

## Source map
- `src/app/page.tsx` — dynamic server boundary, data load, safe failure-state selection.
- `src/app/api/health/route.ts` — database-aware 200/503 health response.
- `src/lib/db/client.ts` — lazy server-only postgres.js connection with conservative pool settings.
- `src/lib/db/query-text.ts` — two static, reviewed, bounded SQL reads.
- `src/lib/db/queries.ts` — consistent transaction and typed view-model mapping.
- `src/components/subscription-dashboard.tsx` — pure presentational spending graph and subscription cards.
- `database/migrations` — schema and fictional seed source of truth.
- `compose.yaml` / `Dockerfile` — local runtime topology and production-compatible standalone build.

## Data flow
```mermaid
flowchart TD
  R[GET /] --> P[page.tsx]
  P --> T[Read-only transaction]
  T --> A[Six-month + current + total aggregate]
  T --> C[Active subscriptions + latest/past prices LIMIT 24]
  A --> V[Typed DashboardData]
  C --> V
  V --> U[Server-rendered UI]
  T -->|error| E[Generic unavailable state]
```

## Browser contract
No form, search, reminder, mutation control, database SDK, local storage, cookie, or direct Supabase request exists. Browser content is display-only.
