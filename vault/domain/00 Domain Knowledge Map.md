---
id: domain-map
network: domain
note_type: map
status: published
jurisdiction: SG
authority: Housing & Development Board
effective_as_of: "2026-07-30"
last_verified: "2026-07-30"
review_due: "2026-08-30"
policy_status: current
source_title: HDB home page
source_url: https://www.hdb.gov.sg/
tags:
  - network/domain
  - map-of-content
---

# Domain knowledge map

This graph is a dated educational model of Singapore public-housing policy. It
does not replace an HDB Flat Eligibility letter, HDB approval, legal advice, or
the terms of a particular sales exercise.

## Applying for a new flat

- [[BTO and HFE]]
  - requires [[Couples and Family Eligibility]] or [[Singles Eligibility]]
  - constrained by [[Income Ceilings]]
    - calculated using [[Income Assessment Period]]
  - constrained by [[Private Property and BTO]]
    - has a review-only branch for [[Senior Private-Property Disposal Exceptions]]
  - affected by [[Previous Housing Subsidies]]

## Ownership and occupation

- [[Minimum Occupation Period]]
  - depends on [[Standard Plus and Prime Flats]]
  - controls [[HDB and Private Property]]
- [[Private Property Resale Wait-Out Change 2026]]
- [[Superseded 15-Month Resale Wait-Out]]
- [[Resale Income Ceilings]]

## Life events

- [[Inheritance and Manner of Holding]]
  - followed by [[Retaining an Inherited HDB]]
  - may involve [[Inheritance and ABSD]]
  - may involve [[Home Protection Scheme Claims]]

## Policy currency

- [[Policy Dates and Source Precedence]]
- [[Future CCA Age Change]]

## Relationship summary

```mermaid
flowchart LR
  BTO --> HFE
  HFE --> Household["Household eligibility"]
  HFE --> Income["Income ceiling"]
  Income --> Period["Income assessment period"]
  HFE --> Property["Property history"]
  BTO --> Class["Standard / Plus / Prime"]
  Class --> MOP
  MOP --> Private["Private-property acquisition"]
  Inheritance --> Holding["Manner of holding"]
  Holding --> Retention["HDB retention eligibility"]
```
