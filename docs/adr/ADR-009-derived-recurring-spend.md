# ADR-009 — Derive recurring-spend graph from price history

Status: Accepted
Date: 2026-07-30
Decision owners: Engineering CTO + solution architect

## Context
The existing graph uses fictional manually seeded charge rows. The owner wants all dummy data removed and the graph to populate from maintained subscriptions.

## Options
1. Derived monthly-equivalent commitments from subscription/price history.
2. Continue manually recording charges.
3. Generate future/past charge rows automatically.
4. Integrate bank/payment data.

## Decision
For each of six month ends, select each active subscription’s latest effective price. Monthly cadence contributes full price and annual cadence contributes price/12. Show latest point as monthly commitment and ×12 as annual commitment. Retain the legacy charge table empty for rollback compatibility but stop querying it.

## Consequences
Graph updates immediately after CRUD and needs no background scheduler. It is a normalized commitment trend, not actual cash-flow spending; annual bills are smoothed across months.

## Validation
Database fixtures cover empty, monthly, annual, start/end boundaries, and price changes. Queries remain bounded/indexed and receive DBA plan review.

## Supersession
Actual-spend reporting requires a new ledger/import architecture and must relabel metrics explicitly.
