# Security and Privacy

Up: [[00 Subtrack Technical Knowledge Map]]
Related: [[System Architecture]], [[Components and Data Flow]], [[../quality/Quality and Testing]], [[../operations/Deployment and Operations]]

## Assets and boundaries
Protect visitor privacy, application integrity, source/deployment provenance, and availability. Untrusted boundaries are browser form input, package dependencies, Git transport, and Vercel delivery.

## Runtime controls
- Zero authentication or authorization surface because no account exists.
- Zero backend/API/database/persistence/analytics/third-party request surface.
- React text rendering only; no unsafe HTML sink.
- Controlled option sets, name length, positive bounded price, and required renewal date.
- No secrets or environment variables required.
- Static page with no user-data logs.

## Response hardening
CSP limits default, base, form, frame, image, font, script, style, connection, and object sources. Additional headers deny framing and MIME sniffing, restrict referrers, and disable camera, microphone, geolocation, and payment APIs.

## Verification
- Production HTTP 200 and all configured headers observed on 2026-07-30.
- Production browser console had zero messages/errors.
- Production dependency audit had zero vulnerabilities.
- Full source and configuration review found no high/critical runtime issue.

## Residual risks
Next.js compatibility requires inline script/style allowances. Development-only lint tooling has a known DoS advisory that is absent from the production graph. Real identity, durable data, notifications, and payments are future trust boundaries and must not reuse this MVP gate without a new threat model.

Canonical reports: `docs/security.md` and `docs/release-gate.md`.
