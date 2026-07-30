# System Architecture

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[Technology Stack]], [[Data Architecture]], [[Components and Data Flow]], [[Security and Privacy]], [[../operations/Deployment and Operations]]

## Context
**Actor:** One authenticated owner; unauthenticated visitors are redirected to login.
**System:** Private subscription manager with recurring-commitment reporting and owner-authorized mutations.
**External systems:** Vercel hosts Next.js/Auth.js. Supabase PostgreSQL stores subscriptions, price history, charges, migration provenance, and hashed login-throttle identifiers. Local QA uses PGlite because Docker is unavailable on this host.

## Containers
1. **Next.js server** — protected `/`, `/login`, Auth.js route, server actions, health endpoint, headers, and sanitized failure states.
2. **React/CSS UI** — login, owner header, empty state, graph/cards, and accessible add/edit/remove dialogs.
3. **Auth.js Credentials** — one environment-configured username, bcrypt password hash, JWT session, and generic failures.
4. **PostgreSQL/Supabase** — subscriptions, effective-dated prices, optional charge ledger, login throttles, constraints, indexes, and migration ledger.
5. **Migration runner** — ordered immutable SQL, cross-platform canonical checksums, and deliberate application only.
6. **Quality system** — unit/domain tests, PGlite integration, standalone Playwright, review gates, and production verification.

## Runtime flow
```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js/Auth.js
  participant D as PostgreSQL/Supabase
  B->>N: GET /
  alt no valid session
    N-->>B: redirect /login
    B->>N: credentials
    N->>D: hashed throttle check/update
    N-->>B: signed JWT session or generic failure
  else valid session
    N->>D: bounded dashboard transaction
    D-->>N: subscriptions + derived commitments
    N-->>B: private manager UI
    B->>N: validated server action
    N->>N: verify session and Zod input
    N->>D: parameterized transaction
    N-->>B: refreshed persisted state
  end
```

## Quality attributes
- **Authorization:** every private read and mutation derives identity from the verified server session.
- **Integrity:** numeric money, ISO dates/currency, effective-price uniqueness, constraints, transactions, and targeted cleanup.
- **Privacy:** no browser database credential, plaintext password, raw throttle address, or fictional fallback data.
- **Availability:** explicit unavailable state and health check; Supabase/Auth.js are runtime dependencies.
- **Performance:** bounded reads, indexed effective-price paths, and one conservative database connection per server instance.

Canonical assessment: `docs/architecture-authenticated-management.md` and ADRs 008–009.
