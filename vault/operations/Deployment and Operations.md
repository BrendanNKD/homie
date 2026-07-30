# Deployment and Operations

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[../architecture/System Architecture]], [[../architecture/Technology Stack]], [[../architecture/Security and Privacy]], [[../quality/Quality and Testing]]

## Delivery topology
```mermaid
flowchart LR
  W[Isolated Engineering worktree] --> B[feature/subscription-manager]
  B --> G[GitHub origin]
  B --> V[Vercel production build]
  V --> C[Vercel CDN]
  C --> U[Demo visitor]
```

## Build contract
Vercel installs the lockfile, runs `next build`, and serves the statically prerendered route. No environment variables, secrets, databases, migrations, scheduled jobs, health API, or stateful runtime are required.

## Operational checks
- Build must compile strict TypeScript and static route generation.
- Root request must return HTTP 200 and hardening headers.
- Browser must load the dashboard without console/JavaScript errors.
- E2E desktop and mobile critical flows must pass.

## Observability
MVP observability is limited to Vercel deployment/build status and HTTP availability. No visitor analytics or user-event logging is enabled to preserve the no-collection scope.

## Rollback
Promote the previous Vercel deployment or revert the release commit. There is no migration, durable application data, or cache invalidation procedure.

## Current release state
- Local release commit: `031ff59` on `feature/subscription-manager`.
- Git push: blocked pending trusted GitHub SSH host/access configuration.
- Vercel production URL: pending official device authorization and deployment.

Update this note after deployment verification.
