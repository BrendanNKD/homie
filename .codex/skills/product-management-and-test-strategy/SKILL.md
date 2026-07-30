---
name: product-management-and-test-strategy
description: Prioritize scope and approve risk-based acceptance-test intent before architecture and implementation.
---

# Product management and test strategy

1. Define user outcome, success metrics, priority, release slice, and explicit exclusions.
2. Review BA requirements for owner intent and scope conflicts.
3. Select critical journeys and failure modes that gate release.
4. Map each requirement to the cheapest correct automated level: unit, database, integration, browser, security, or manual design review.
5. Require tests for authentication failure, authorization denial, validation, empty data, CRUD, recovery, and regression.
6. Approve the pre-implementation matrix; require Red evidence before Green implementation.
7. Reject silent scope expansion or tests coupled to implementation details.
8. At release, confirm delivered behavior provides the intended outcome.

Do not approve architecture, implementation, or release without objective evidence and owner escalation for material trade-offs.
