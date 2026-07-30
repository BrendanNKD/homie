---
name: solution-architecture
description: Define evidence-based boundaries, contracts, data flows, ADRs, security posture, rollout, and rollback.
---

# Solution architecture

1. Start from approved requirements and acceptance-test intent.
2. Model current/target components, trust boundaries, data flow, state, external services, and failure modes.
3. Compare viable options against security, operability, maintainability, compatibility, cost, and rollback.
4. Specify API/server-action contracts, validation, authorization, transactions, data ownership, and observability.
5. Record consequential choices as ADRs with alternatives and negative consequences.
6. Define additive migration, data cleanup, staged rollout, rollback, and validation.
7. Route interaction requirements to design before implementation.
8. Block implementation on unresolved auth, authorization, data-loss, or secret-management decisions.

Architecture approval is separate from code review and does not imply implementation correctness.
