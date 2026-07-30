# Technology Stack

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[System Architecture]], [[Components and Data Flow]], [[../quality/Quality and Testing]], [[../operations/Deployment and Operations]]

| Layer | Technology | Version / mode | Purpose |
|---|---|---|---|
| Runtime | Node.js | >=22; verified 24.14.1 | Build and local server runtime |
| Framework | Next.js | 16.2.12, App Router, Turbopack | Static route, metadata, headers, Vercel integration |
| UI | React | 19.2.8 | Client state and interactive rendering |
| Language | TypeScript | 5.9.3, strict | Contracts and compile-time checks |
| Styling | Plain CSS | Design tokens + media queries | No component or chart dependency |
| Lint | ESLint + Next config | 9.39.5 / 16.2.12 | Framework and accessibility-oriented static checks |
| Browser QA | Playwright Test | Lockfile-pinned | Chromium desktop/mobile flows and header assertions |
| Package manager | npm | Verified 11.11.0 | Dependency lock and scripts |
| Source control | Git | Feature branch | Provenance and rollback |
| Hosting | Vercel | Static Next.js deployment | Production demo delivery |
| Knowledge model | Obsidian Markdown + Canvas | Repository-local | Navigable architecture and evidence graph |

## Dependency strategy
Runtime dependencies are only Next.js, React, and React DOM. Charts and icons are native CSS/SVG to limit bundle and supply-chain surface. `package-lock.json` is authoritative.

## Standard commands
```text
npm install
npm run dev
npm run typecheck
npm run lint
npm run build
npm run test:e2e
npm start
```

## Known tooling constraint
The supported ESLint 9 graph includes a development-only `brace-expansion` advisory through minimatch. ESLint 10 and a forced brace-expansion override were tested and rejected due plugin/API incompatibility. Production audit reports zero vulnerabilities.
