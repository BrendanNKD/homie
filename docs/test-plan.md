# Database-backed MVP test plan

| ID | Level | Scenario | Expected | Owner |
|---|---|---|---|---|
| DB-1 | Migration | Apply schema twice | First creates/updates; second succeeds without duplicate seed rows | DBA |
| DB-2 | Integrity | Invalid price, cadence, date range, duplicate effective date | PostgreSQL rejects each invalid write | DBA |
| DB-3 | Query | Six-month aggregate with empty month | Six ordered rows; missing activity is zero | DBA/QA |
| DB-4 | Query | Current and past prices | Latest effective price selected; prior values newest-first; no N+1 | DBA |
| UI-1 | Browser | Database-backed dashboard | Current month, total spend, six graph bars, and cards render | QA |
| UI-2 | Browser | Card without prior price | “No previous price changes” state is clear | QA |
| UI-3 | Browser | Database unavailable | Generic unavailable state; no secret/error details | QA/Security |
| UI-4 | Browser | Pixel 7 and desktop | No viewport overflow; both product areas usable | QA |
| OPS-1 | Compose | `docker compose up --build` | App and healthy Postgres start with seeded data | DevOps |
| OPS-2 | Vercel/Supabase | Deployed root request | HTTP 200, live DB values, hardening headers, no browser error | DevOps |
| SEC-1 | Static/runtime | Secret scan and production audit | No leaked URL; no high/critical production advisory | Security |

Gate requires typecheck, lint, build, migration/query evidence, Playwright, security review, and production smoke verification. Docker execution may be reported unavailable only if the host lacks Docker; configuration must still be parsed/validated independently.
