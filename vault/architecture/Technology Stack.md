# Technology Stack

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[System Architecture]], [[Data Architecture]], [[Components and Data Flow]], [[../quality/Quality and Testing]], [[../operations/Deployment and Operations]]

| Layer | Technology | Version / mode | Purpose |
|---|---|---|---|
| Runtime | Node.js | >=22; verified 24.14.1 | Build, migration, and standalone server |
| Framework | Next.js | 16.2.12 App Router | Dynamic server rendering, health route, headers, Vercel integration |
| UI | React | 19.2.8 server-rendered | Typed presentational dashboard |
| Language | TypeScript | 5.9.3 strict | Contracts and compile-time checks |
| Database | PostgreSQL | 17 locally; Supabase hosted | Durable test subscriptions, prices, and charges |
| Driver | postgres.js | 3.4.x, max 1, prepare false | Server-only pooled SQL and Supabase transaction-pooler compatibility |
| Local orchestration | Docker Compose | app + postgres:17-alpine | Reproducible local stack |
| Embedded DB QA | PGlite + socket | dev-only | Real PostgreSQL semantics where Docker is unavailable |
| Browser QA | Playwright | desktop Chromium + Pixel 7 | Production standalone-runtime E2E |
| Styling | Plain CSS/SVG | responsive tokens | Minimal dependency and accessible presentation |
| Hosting | Vercel + Supabase | dynamic Next.js + pooled PostgreSQL | Production demo topology |
| Knowledge model | Obsidian Markdown + Canvas | repository-local | Linked technical architecture |

## Commands
```text
npm run db:migrate
npm run test:db
npm run typecheck
npm run lint
npm run build
npm run test:e2e
docker compose up --build
```

Production dependency audit reports zero vulnerabilities. Development tooling advisories are evaluated separately and do not enter the runtime image.
