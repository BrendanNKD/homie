# BA/PM test-first matrix — authenticated management

Date: 2026-07-30
Status: Approved before implementation
Owners: Business analyst + product manager

| ID | Requirement/risk | Level | Red-first scenario | Expected Green evidence |
|---|---|---|---|---|
| T-AUTH-01 | AUTH-001/004 | browser | Visit `/` without session | Redirect to labeled `/login`; no dashboard data |
| T-AUTH-02 | AUTH-002 | browser/integration | Invalid username/password | Generic error, no field disclosure, no session |
| T-AUTH-03 | AUTH-002/003 | browser | Valid configured credentials then logout | Dashboard visible, then access returns to login |
| T-AUTH-04 | AUTH-005 | integration | Repeated failed credentials for same hashed identifier | Attempts recorded; blocked response remains generic; raw address absent |
| T-AUTH-05 | SUB-004 | integration | Invoke create/update/remove without session | Denied; row counts unchanged |
| T-DATA-01 | DATA-001 | database | Apply migration after known seed | Exact four seed records/dependents removed; unrelated row preserved; replay skips/checksums |
| T-DATA-02 | DATA-002 | database/browser | No subscriptions | Six zero points, zero commitments, empty guidance |
| T-GRAPH-01 | GRAPH-001/002 | database | Monthly 12 + annual 120 active | Current monthly equivalent 22; annual 264 |
| T-GRAPH-02 | GRAPH-001/HIST-001 | database | Later monthly price changes from 10 to 15 | Earlier month 10, later 15; history preserved |
| T-CRUD-01 | SUB-001 | integration/browser | Valid create | Subscription/current price visible; graph updates |
| T-CRUD-02 | SUB-002 | integration/browser | Edit metadata and append price | Metadata/current/history/graph update atomically |
| T-CRUD-03 | SUB-003 | integration/browser | Cancel then confirm removal | Cancel unchanged; confirm removes and recalculates |
| T-VAL-01 | SUB-004/SEC | unit/integration | Blank/oversized/negative/invalid dates/currency | Field errors; no partial write; no raw SQL/error |
| T-ACC-01 | ACC-001 | browser | Keyboard login/dialog/confirmation at desktop/mobile | Labels, focus, alert, no overflow, reduced-motion safe |
| T-SEC-01 | SEC-001/002 | scan/browser | Inspect staged/live output | No plaintext/hash/session/DB secret, secure headers/cookies, no console errors |
| T-REG-01 | Existing behavior | full suite | Type/lint/db/build/E2E/audit/migration replay | Required suite green with sanitized artifacts |

## TDD gate
Tests must first fail because auth, mutation, cleanup, or derived graph behavior is absent. Harness/config failures do not count as Red. Implementation starts only after Red output is recorded in `docs/qa-authenticated-management.md`.
