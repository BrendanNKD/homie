---
id: eng-assessment-api
network: engineering
note_type: api
status: active
last_updated: 2026-07-30
tags:
  - network/engineering
  - api
related:
  - "[[System Architecture]]"
  - "[[RAG Pipeline]]"
  - "[[Security and Threat Model]]"
---

# Assessment API

## `POST /api/assess`

Content type: `application/json`. The maximum accepted body is intentionally
small. Unknown object keys are rejected.

```ts
type AssessmentRequest = {
  question: string; // 10..800 characters
  situation: {
    housingOption: "bto" | "resale_hdb" | "private_property" |
      "inherit_hdb" | "not_sure";
    householdType: "family" | "couple" | "single" |
      "multi_generation" | "not_sure";
    applicantCitizenship: "sc" | "spr" | "other" | "not_sure";
    coApplicantCitizenship: "sc" | "spr" | "other" | "not_sure";
    age: number | null;
    monthlyHouseholdIncome: number | null;
    ownsHdb: "yes" | "no" | "not_sure";
    hdbMopStatus: "met" | "not_met" | "not_sure" | "not_applicable";
    privatePropertyStatus: "never_owned" | "currently_owns" |
      "disposed" | "not_sure";
    disposedPrivatePropertyMonthsAgo: number | null;
    inheritedHdb: "yes" | "no" | "not_sure";
  };
};
```

`disposedPrivatePropertyMonthsAgo` is accepted only when
`privatePropertyStatus` is `disposed` and must otherwise be `null`. It may
remain `null` when a former owner does not know the legal disposal date; HOMIE
then reports that date as a missing fact. This keeps a never-owner distinct from
a former owner whose disposal date is unknown.

The successful response has:

- `requestId`: random per-request identifier with no embedded user data
- `outcome`: `may_qualify`, `restrictions_apply`, `cannot_determine`, or
  `needs_review`
- `headline`, `summary`, and `disclaimer`
- `answerCitationIds[]`: retrieved evidence IDs supporting the reviewed outcome,
  headline, and summary (empty in evidence-only mode)
- `missingFacts[]`
- `restrictions[]`, each with retrieved citation IDs
- `citations[]`: note, section, excerpt, source agency/title/URL, effective and
  verification dates
- `review`: `supported`, `partially_supported`, `needs_review`, or `unavailable`
- `trace[]`: four public stage summaries and durations
- `runtime`: `local_model` or `evidence_only`, model names, and vault timestamp

HTTP errors use:

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Check the highlighted details and try again.",
    "requestId": "..."
  }
}
```

Do not return stack traces, prompts, raw model output, filesystem paths, or
chain-of-thought. When the configured local inference capacity is occupied, the
route returns HTTP `429` with code `ASSESSMENT_BUSY` and a short `Retry-After`
header.

## `GET /api/health`

Returns web readiness, policy-note count, latest vault verification date, and
whether Ollama and the configured models are reachable. It does not echo
environment values or internal network addresses.
