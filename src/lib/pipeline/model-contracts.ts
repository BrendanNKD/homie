import { z } from "zod";

import { outcomeSchema } from "@/lib/contracts/assessment";

const modelCitationIdSchema = z.string().trim().min(1).max(180);
const modelCitationIdsSchema = z
  .array(modelCitationIdSchema)
  .min(1)
  .max(8)
  .refine(
    (citationIds) => new Set(citationIds).size === citationIds.length,
    "Citation IDs must be unique.",
  );

export const modelRestrictionSchema = z
  .object({
    id: z.string().trim().regex(/^[a-z0-9][a-z0-9-]{0,79}$/),
    title: z.string().trim().min(1).max(160),
    explanation: z.string().trim().min(1).max(1_200),
    citationIds: modelCitationIdsSchema,
  })
  .strict();

export const domainAgentOutputSchema = z
  .object({
    outcome: outcomeSchema,
    outcomeRationale: z.string().trim().min(1).max(1_000),
    outcomeCitationIds: modelCitationIdsSchema,
    restrictions: z.array(modelRestrictionSchema).max(10),
    missingFacts: z.array(z.string().trim().min(1).max(240)).max(20),
  })
  .strict();

export const explanationAgentOutputSchema = z
  .object({
    outcome: outcomeSchema,
    headline: z.string().trim().min(1).max(220),
    headlineCitationIds: modelCitationIdsSchema,
    summary: z.string().trim().min(1).max(2_000),
    summaryCitationIds: modelCitationIdsSchema,
    restrictions: z.array(modelRestrictionSchema).max(10),
  })
  .strict();

export const reviewerAgentOutputSchema = z
  .object({
    overall: z.enum([
      "supported",
      "partially_supported",
      "needs_review",
    ]),
    situationConsistency: z.enum(["consistent", "inconsistent", "uncertain"]),
    claims: z
      .array(
        z
          .object({
            claimId: z.string().trim().min(1).max(80),
            verdict: z.enum(["supported", "unsupported", "uncertain"]),
            citationIds: modelCitationIdsSchema,
          })
          .strict(),
      )
      .min(3)
      .max(13),
  })
  .strict();

export type DomainAgentOutput = z.infer<typeof domainAgentOutputSchema>;
export type ExplanationAgentOutput = z.infer<
  typeof explanationAgentOutputSchema
>;
export type ReviewerAgentOutput = z.infer<typeof reviewerAgentOutputSchema>;
