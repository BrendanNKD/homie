import "server-only";

import {
  assessmentResponseSchema,
  EDUCATIONAL_DISCLAIMER,
  type AssessmentRequest,
  type AssessmentResponse,
  type Citation,
  type ReviewStatus,
  type TraceEntry,
} from "@/lib/contracts/assessment";
import { OllamaClient } from "@/lib/ollama";
import { deriveStructuredMissingFacts } from "@/lib/policy/missing-facts";
import {
  runDomainAgent,
  runExplanationAgent,
  runReviewerAgent,
} from "@/lib/pipeline/agents";
import { readAssessmentTimeoutMs } from "@/lib/pipeline/capacity";
import type {
  DomainAgentOutput,
  ExplanationAgentOutput,
} from "@/lib/pipeline/model-contracts";
import {
  reviewDeterministically,
  validateModelReview,
} from "@/lib/pipeline/review";
import { retrieveEvidence, type RetrievalResult } from "@/lib/retrieval";
import {
  createCitationExcerpt,
} from "@/lib/vault/chunker";
import {
  loadPolicyVault,
  type EvidenceChunk,
  type PolicyVaultSnapshot,
} from "@/lib/vault";

export async function assessHousingSituation(
  request: AssessmentRequest,
  requestId: string,
  requestSignal?: AbortSignal,
): Promise<AssessmentResponse> {
  const deadlineSignal = AbortSignal.timeout(readAssessmentTimeoutMs());
  const assessmentSignal = requestSignal
    ? AbortSignal.any([requestSignal, deadlineSignal])
    : deadlineSignal;
  const vault = await loadPolicyVault();
  const ollama = new OllamaClient(undefined, assessmentSignal);
  const trace: TraceEntry[] = [];

  const retrievalStartedAt = performance.now();
  const availability = await ollama.getAvailability();
  const retrieval = await retrieveEvidence(request, vault, ollama, {
    useEmbeddings: availability.embeddingModelAvailable,
  });
  trace.push({
    stage: "retrieval",
    status:
      retrieval.mode === "hybrid" || retrieval.evidence.length > 0
        ? "completed"
        : "degraded",
    summary: retrievalSummary(retrieval),
    durationMs: elapsedMilliseconds(retrievalStartedAt),
  });

  if (retrieval.evidence.length === 0) {
    return evidenceOnlyResponse({
      request,
      requestId,
      vault,
      ollama,
      retrieval,
      trace,
      review: "needs_review",
      failedStage: "domain",
      failedStageSummary:
        "No matching published evidence was available for domain analysis.",
    });
  }

  if (!availability.chatModelAvailable) {
    return evidenceOnlyResponse({
      request,
      requestId,
      vault,
      ollama,
      retrieval,
      trace,
      review: "unavailable",
      failedStage: "domain",
      failedStageSummary:
        "The local answer model is unavailable; evidence-only mode is active.",
    });
  }

  let domain: DomainAgentOutput;
  const domainStartedAt = performance.now();
  try {
    const modelDomain = await runDomainAgent(
      request,
      retrieval.evidence,
      ollama,
    );
    domain = {
      ...modelDomain,
      missingFacts: [
        ...new Set([
          ...modelDomain.missingFacts,
          ...deriveStructuredMissingFacts(request),
        ]),
      ].slice(0, 20),
    };
    trace.push({
      stage: "domain",
      status: "completed",
      summary: "Applicable restrictions and missing details were identified.",
      durationMs: elapsedMilliseconds(domainStartedAt),
    });
  } catch {
    trace.push({
      stage: "domain",
      status: "degraded",
      summary:
        "Domain analysis did not complete; evidence-only mode is active.",
      durationMs: elapsedMilliseconds(domainStartedAt),
    });
    return evidenceOnlyResponse({
      request,
      requestId,
      vault,
      ollama,
      retrieval,
      trace,
      review: "unavailable",
    });
  }

  let explanation: ExplanationAgentOutput;
  const explanationStartedAt = performance.now();
  try {
    explanation = await runExplanationAgent(
      domain,
      retrieval.evidence,
      ollama,
    );
    trace.push({
      stage: "explanation",
      status: "completed",
      summary: "The domain analysis was rewritten in measured language.",
      durationMs: elapsedMilliseconds(explanationStartedAt),
    });
  } catch {
    trace.push({
      stage: "explanation",
      status: "degraded",
      summary:
        "The explanation did not complete; unreviewed model output was discarded.",
      durationMs: elapsedMilliseconds(explanationStartedAt),
    });
    return evidenceOnlyResponse({
      request,
      requestId,
      vault,
      ollama,
      retrieval,
      trace,
      review: "unavailable",
    });
  }

  const reviewerStartedAt = performance.now();
  const deterministicReview = reviewDeterministically(
    domain,
    explanation,
    retrieval.evidence,
  );

  if (!deterministicReview.ok) {
    trace.push({
      stage: "reviewer",
      status: "degraded",
      summary:
        "Citation or policy-currency checks require further review; generated claims were discarded.",
      durationMs: elapsedMilliseconds(reviewerStartedAt),
    });
    return evidenceOnlyResponse({
      request,
      requestId,
      vault,
      ollama,
      retrieval,
      trace,
      review: "needs_review",
    });
  }

  try {
    const modelReview = await runReviewerAgent(
      request,
      domain,
      explanation,
      retrieval.evidence,
      ollama,
    );
    if (!validateModelReview(modelReview, domain, explanation)) {
      trace.push({
        stage: "reviewer",
        status: "degraded",
        summary:
          "The evidence reviewer found incomplete support; generated claims were discarded.",
        durationMs: elapsedMilliseconds(reviewerStartedAt),
      });
      return evidenceOnlyResponse({
        request,
        requestId,
        vault,
        ollama,
        retrieval,
        trace,
        review:
          modelReview.overall === "partially_supported"
            ? "partially_supported"
            : "needs_review",
      });
    }
  } catch {
    trace.push({
      stage: "reviewer",
      status: "degraded",
      summary:
        "The evidence reviewer is unavailable; unreviewed claims were discarded.",
      durationMs: elapsedMilliseconds(reviewerStartedAt),
    });
    return evidenceOnlyResponse({
      request,
      requestId,
      vault,
      ollama,
      retrieval,
      trace,
      review: "unavailable",
    });
  }

  trace.push({
    stage: "reviewer",
    status: "completed",
    summary:
      "Every returned claim and citation passed deterministic and model review.",
    durationMs: elapsedMilliseconds(reviewerStartedAt),
  });

  const answerCitationIds = [
    ...new Set([
      ...domain.outcomeCitationIds,
      ...explanation.headlineCitationIds,
      ...explanation.summaryCitationIds,
    ]),
  ];
  const usedCitationIds = new Set([
    ...answerCitationIds,
    ...explanation.restrictions.flatMap(
      (restriction) => restriction.citationIds,
    ),
  ]);
  const citedEvidence = retrieval.evidence.filter((chunk) =>
    usedCitationIds.has(chunk.id),
  );

  return assessmentResponseSchema.parse({
    requestId,
    outcome: domain.outcome,
    headline: explanation.headline,
    summary: explanation.summary,
    disclaimer: EDUCATIONAL_DISCLAIMER,
    answerCitationIds,
    missingFacts: domain.missingFacts,
    restrictions: explanation.restrictions,
    citations: citedEvidence.map(toCitation),
    review: "supported",
    trace,
    runtime: {
      mode: "local_model",
      chatModel: ollama.config.chatModel,
      embeddingModel: ollama.config.embeddingModel,
      retrievalMode: retrieval.mode,
      vaultLastVerified: vault.latestVerificationDate,
    },
  });
}

function evidenceOnlyResponse(options: {
  request: AssessmentRequest;
  requestId: string;
  vault: PolicyVaultSnapshot;
  ollama: OllamaClient;
  retrieval: RetrievalResult;
  trace: TraceEntry[];
  review: ReviewStatus;
  failedStage?: "domain" | "explanation" | "reviewer";
  failedStageSummary?: string;
}): AssessmentResponse {
  const trace = completeTrace(
    options.trace,
    options.failedStage,
    options.failedStageSummary,
  );

  return assessmentResponseSchema.parse({
    requestId: options.requestId,
    outcome: "needs_review",
    headline: "The retrieved sources need further review",
    summary:
      "HOMIE found potentially relevant official policy evidence, but it could not produce and verify a fully supported answer. Review the sources below, add any missing details, and seek official confirmation where needed.",
    disclaimer: EDUCATIONAL_DISCLAIMER,
    answerCitationIds: [],
    missingFacts: deriveStructuredMissingFacts(options.request),
    restrictions: [],
    citations: options.retrieval.evidence.map(toCitation),
    review: options.review,
    trace,
    runtime: {
      mode: "evidence_only",
      chatModel: options.ollama.config.chatModel,
      embeddingModel: options.ollama.config.embeddingModel,
      retrievalMode: options.retrieval.mode,
      vaultLastVerified: options.vault.latestVerificationDate,
    },
  });
}

function completeTrace(
  existing: TraceEntry[],
  failedStage?: TraceEntry["stage"],
  failedStageSummary?: string,
): TraceEntry[] {
  const stages: TraceEntry["stage"][] = [
    "retrieval",
    "domain",
    "explanation",
    "reviewer",
  ];
  const byStage = new Map(existing.map((entry) => [entry.stage, entry]));

  if (failedStage && !byStage.has(failedStage)) {
    byStage.set(failedStage, {
      stage: failedStage,
      status: "degraded",
      summary: failedStageSummary ?? "This stage did not complete.",
      durationMs: 0,
    });
  }

  return stages.map(
    (stage) =>
      byStage.get(stage) ?? {
        stage,
        status: "skipped",
        summary: "Skipped because an earlier stage did not complete safely.",
        durationMs: 0,
      },
  );
}

function toCitation(chunk: EvidenceChunk): Citation {
  return {
    id: chunk.id,
    noteId: chunk.noteId,
    noteTitle: chunk.noteTitle,
    section: chunk.section,
    excerpt: createCitationExcerpt(chunk.content) || chunk.noteTitle,
    sourceAgency: chunk.sourceAgency,
    sourceTitle: chunk.sourceTitle,
    sourceUrl: chunk.sourceUrl,
    effectiveAsOf: chunk.effectiveAsOf,
    lastVerified: chunk.lastVerified,
  };
}

function retrievalSummary(retrieval: RetrievalResult): string {
  if (retrieval.evidence.length === 0) {
    return "No matching published policy evidence was found.";
  }

  return retrieval.mode === "hybrid"
    ? `Found ${retrieval.evidence.length} relevant policy notes using lexical and local semantic retrieval.`
    : `Found ${retrieval.evidence.length} relevant policy notes using lexical retrieval.`;
}

function elapsedMilliseconds(startedAt: number): number {
  return Math.max(0, Math.round(performance.now() - startedAt));
}
