# Technology Stack

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[System Architecture]], [[Data Architecture]], [[Components and Data Flow]], [[../quality/Quality and Testing]], [[../operations/Deployment and Operations]]

| Layer | Technology | Version / mode | Purpose |
|---|---|---|---|
| Runtime | Node.js | >=22; verified 24.14.1 | Build, migration, standalone server, secure tooling |
| Framework | Next.js | 16.2.12 App Router | Protected SSR, server actions, Auth.js/health routes, Vercel integration |
| UI | React | 19.2.8 | Server-first dashboard plus accessible client forms/dialogs |
| Language | TypeScript | 5.9.3 strict | Contracts and compile-time checks |
| Authentication | NextAuth/Auth.js | next-auth 4.24.15 Credentials + JWT | Temporary one-account session boundary |
| Credential hash | bcryptjs | 3.0.3, cost 12 | Slow password verification without plaintext persistence |
| Validation | Zod | 4.4.3 | Server-side bounded FormData/domain validation |
| Database | PostgreSQL | 17-compatible; Supabase hosted | Subscriptions, price history, charges, throttles, migration ledger |
| Driver | postgres.js | 3.4.x, max 1, prepare false | Server-only SQL and pooler compatibility |
| Local DB QA | PGlite + socket | dev-only | Executable PostgreSQL semantics where Docker is unavailable |
| Browser QA | Playwright | desktop + mobile Chromium | Authenticated production-runtime E2E |
| Styling | Plain CSS/SVG | responsive/accessibility tokens | Minimal dependency UI |
| Hosting | Vercel + Supabase | dynamic Next.js + session-pooled PostgreSQL | Private production topology |
| Knowledge | Obsidian Markdown + Canvas | repository-local | Linked architecture and evidence model |

## Commands
```text
npm run db:migrate
npm run test:unit
npm run test:db
npm run typecheck
npm run lint
npm run build
npm run test:e2e:prepare
npm run test:e2e
```

Production dependency audit reports zero vulnerabilities. Docker assets remain present, but executable Docker evidence is unavailable on this host.
