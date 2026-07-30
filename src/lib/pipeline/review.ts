import "server-only";

import { getSingaporeDate } from "@/lib/policy/date";
import { isAllowedOfficialUrl } from "@/lib/vault/schema";
import type { EvidenceChunk } from "@/lib/vault";
import type {
  DomainAgentOutput,
  ExplanationAgentOutput,
  ReviewerAgentOutput,
} from "@/lib/pipeline/model-contracts";

export type DeterministicReview =
  | { ok: true }
  | {
      ok: false;
      code:
        | "CITATION_MISMATCH"
        | "CONFLICTING_EVIDENCE"
        | "HUMAN_REVIEW_REQUIRED"
        | "INVALID_OUTCOME"
        | "INVALID_PROVENANCE"
        | "RESTRICTION_MISMATCH"
        | "STALE_EVIDENCE";
    };

export function reviewDeterministically(
  domain: DomainAgentOutput,
  explanation: ExplanationAgentOutput,
  evidence: EvidenceChunk[],
): DeterministicReview {
  const evidenceById = new Map(evidence.map((chunk) => [chunk.id, chunk]));
  const domainIds = domain.restrictions.map((restriction) => restriction.id);
  const explanationIds = explanation.restrictions.map(
    (restriction) => restriction.id,
  );

  if (
    explanation.outcome !== domain.outcome ||
    new Set(domainIds).size !== domainIds.length ||
    new Set(explanationIds).size !== explanationIds.length ||
    !sameStringSet(domainIds, explanationIds)
  ) {
    return { ok: false, code: "RESTRICTION_MISMATCH" };
  }

  if (
    (domain.outcome === "restrictions_apply" &&
      domain.restrictions.length === 0) ||
    (domain.outcome === "cannot_determine" &&
      domain.missingFacts.length === 0) ||
    (domain.outcome === "may_qualify" && domain.missingFacts.length > 0)
  ) {
    return { ok: false, code: "INVALID_OUTCOME" };
  }

  const citedIds = [
    ...domain.outcomeCitationIds,
    ...domain.restrictions.flatMap((restriction) => restriction.citationIds),
    ...explanation.headlineCitationIds,
    ...explanation.summaryCitationIds,
    ...explanation.restrictions.flatMap(
      (restriction) => restriction.citationIds,
    ),
  ];

  if (
    citedIds.length === 0 ||
    citedIds.some((citationId) => !evidenceById.has(citationId))
  ) {
    return { ok: false, code: "CITATION_MISMATCH" };
  }

  if (
    evidence.some(
      (chunk) =>
        !isAllowedOfficialUrl(chunk.sourceUrl) ||
        !chunk.sourceAgency ||
        !chunk.sourceTitle ||
        !chunk.effectiveAsOf ||
        !chunk.lastVerified,
    )
  ) {
    return { ok: false, code: "INVALID_PROVENANCE" };
  }

  const citedEvidence = [
    ...new Set(citedIds),
  ].flatMap((citationId) => {
    const chunk = evidenceById.get(citationId);
    return chunk ? [chunk] : [];
  });
  const today = getSingaporeDate();

  if (
    citedEvidence.some(
      (chunk) =>
        chunk.policyStatus !== "current" ||
        chunk.reviewDue < today ||
        chunk.effectiveAsOf > today ||
        chunk.lastVerified > today,
    )
  ) {
    return { ok: false, code: "STALE_EVIDENCE" };
  }

  if (containsConflict(citedEvidence)) {
    return { ok: false, code: "CONFLICTING_EVIDENCE" };
  }

  if (
    domain.outcome !== "needs_review" &&
    citedEvidence.some((chunk) => chunk.humanReviewRequired)
  ) {
    return { ok: false, code: "HUMAN_REVIEW_REQUIRED" };
  }

  return { ok: true };
}

export function validateModelReview(
  review: ReviewerAgentOutput,
  domain: DomainAgentOutput,
  explanation: ExplanationAgentOutput,
): boolean {
  const claims = new Map<string, string[]>([
    ["outcome", domain.outcomeCitationIds],
    ["headline", explanation.headlineCitationIds],
    ["summary", explanation.summaryCitationIds],
    ...explanation.restrictions.map(
      (restriction): [string, string[]] => [
        restriction.id,
        restriction.citationIds,
      ],
    ),
  ]);
  const reviewedIds = review.claims.map((claim) => claim.claimId);

  if (
    new Set(reviewedIds).size !== reviewedIds.length ||
    !sameStringSet([...claims.keys()], reviewedIds)
  ) {
    return false;
  }

  for (const claim of review.claims) {
    const allowedCitations = claims.get(claim.claimId);
    if (
      !allowedCitations ||
      !sameStringSet(allowedCitations, claim.citationIds)
    ) {
      return false;
    }
  }

  return (
    review.overall === "supported" &&
    review.situationConsistency === "consistent" &&
    review.claims.every((claim) => claim.verdict === "supported")
  );
}

function containsConflict(evidence: EvidenceChunk[]): boolean {
  const noteIds = new Set(evidence.map((chunk) => chunk.noteId));
  return evidence.some(
    (chunk) =>
      chunk.supersedes.some((noteId) => noteIds.has(noteId)) ||
      chunk.supersededBy.some((noteId) => noteIds.has(noteId)),
  );
}

function sameStringSet(left: string[], right: string[]): boolean {
  return (
    left.length === right.length &&
    left.every((value) => right.includes(value))
  );
}
