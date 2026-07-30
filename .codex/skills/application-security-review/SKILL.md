---
name: application-security-review
description: Threat-model and gate authentication, authorization, secrets, inputs, dependencies, privacy, and abuse resistance.
---

# Application security review

1. Identify assets, actors, entry points, trust boundaries, abuse cases, and data classification.
2. Review credential KDF, generic errors, session secret/expiry/cookies, CSRF, redirect safety, and brute-force handling.
3. Verify every mutation authenticates and authorizes server-side and ignores client identity claims.
4. Review validation, parameterized SQL, XSS/output encoding, logging, dependency advisories, headers, and secret isolation.
5. Test unauthenticated access, invalid credentials, tampered IDs, invalid values, and sensitive-error leakage.
6. Classify findings by severity/likelihood/impact and specify reproducible verification.
7. Return fail/conditional/pass; send remediation to implementation and re-review.

Block release for exposed credentials, unknown authorization, unresolved critical/high findings, or missing negative-path evidence.
