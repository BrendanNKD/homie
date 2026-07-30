import { z } from "zod";

const uncertainChoice = <T extends readonly [string, ...string[]]>(values: T) =>
  z.enum(values);

export const situationSchema = z
  .object({
    housingOption: uncertainChoice([
      "bto",
      "resale_hdb",
      "private_property",
      "inherit_hdb",
      "not_sure",
    ]),
    householdType: uncertainChoice([
      "family",
      "couple",
      "single",
      "multi_generation",
      "not_sure",
    ]),
    applicantCitizenship: uncertainChoice(["sc", "spr", "other", "not_sure"]),
    coApplicantCitizenship: uncertainChoice([
      "sc",
      "spr",
      "other",
      "not_sure",
    ]),
    age: z.number().int().min(0).max(130).nullable(),
    monthlyHouseholdIncome: z.number().finite().min(0).max(10_000_000).nullable(),
    ownsHdb: uncertainChoice(["yes", "no", "not_sure"]),
    hdbMopStatus: uncertainChoice([
      "met",
      "not_met",
      "not_sure",
      "not_applicable",
    ]),
    privatePropertyStatus: uncertainChoice([
      "never_owned",
      "currently_owns",
      "disposed",
      "not_sure",
    ]),
    disposedPrivatePropertyMonthsAgo: z
      .number()
      .int()
      .min(0)
      .max(1_200)
      .nullable(),
    inheritedHdb: uncertainChoice(["yes", "no", "not_sure"]),
  })
  .strict()
  .superRefine((situation, context) => {
    if (
      situation.privatePropertyStatus !== "disposed" &&
      situation.disposedPrivatePropertyMonthsAgo !== null
    ) {
      context.addIssue({
        code: "custom",
        path: ["disposedPrivatePropertyMonthsAgo"],
        message:
          "Disposal months are accepted only when privatePropertyStatus is disposed.",
      });
    }
  });

export const assessmentRequestSchema = z
  .object({
    question: z.string().trim().min(10).max(800),
    situation: situationSchema,
  })
  .strict();

export const outcomeSchema = z.enum([
  "may_qualify",
  "restrictions_apply",
  "cannot_determine",
  "needs_review",
]);

export const reviewStatusSchema = z.enum([
  "supported",
  "partially_supported",
  "needs_review",
  "unavailable",
]);

export const restrictionSchema = z
  .object({
    id: z.string().min(1).max(80),
    title: z.string().min(1).max(160),
    explanation: z.string().min(1).max(1_200),
    citationIds: z.array(z.string().min(1).max(180)).min(1).max(8),
  })
  .strict();

export const citationSchema = z
  .object({
    id: z.string().min(1).max(180),
    noteId: z.string().min(1).max(120),
    noteTitle: z.string().min(1).max(200),
    section: z.string().min(1).max(240),
    excerpt: z.string().min(1).max(600),
    sourceAgency: z.string().min(1).max(160),
    sourceTitle: z.string().min(1).max(240),
    sourceUrl: z.url().max(2_048),
    effectiveAsOf: z.iso.date(),
    lastVerified: z.iso.date(),
  })
  .strict();

export const traceEntrySchema = z
  .object({
    stage: z.enum(["retrieval", "domain", "explanation", "reviewer"]),
    status: z.enum(["completed", "degraded", "skipped"]),
    summary: z.string().min(1).max(240),
    durationMs: z.number().int().min(0),
  })
  .strict();

export const assessmentResponseSchema = z
  .object({
    requestId: z.uuid(),
    outcome: outcomeSchema,
    headline: z.string().min(1).max(220),
    summary: z.string().min(1).max(2_000),
    disclaimer: z.string().min(1).max(600),
    answerCitationIds: z.array(z.string().min(1).max(180)).max(12),
    missingFacts: z.array(z.string().min(1).max(240)).max(24),
    restrictions: z.array(restrictionSchema).max(12),
    citations: z.array(citationSchema).max(12),
    review: reviewStatusSchema,
    trace: z.array(traceEntrySchema).length(4),
    runtime: z
      .object({
        mode: z.enum(["local_model", "evidence_only"]),
        chatModel: z.string().min(1).max(100),
        embeddingModel: z.string().min(1).max(100),
        retrievalMode: z.enum(["hybrid", "lexical"]),
        vaultLastVerified: z.iso.date(),
      })
      .strict(),
  })
  .strict();

export type Situation = z.infer<typeof situationSchema>;
export type AssessmentRequest = z.infer<typeof assessmentRequestSchema>;
export type AssessmentResponse = z.infer<typeof assessmentResponseSchema>;
export type AssessmentOutcome = z.infer<typeof outcomeSchema>;
export type ReviewStatus = z.infer<typeof reviewStatusSchema>;
export type Restriction = z.infer<typeof restrictionSchema>;
export type Citation = z.infer<typeof citationSchema>;
export type TraceEntry = z.infer<typeof traceEntrySchema>;

export const DEFAULT_SITUATION: Situation = {
  housingOption: "not_sure",
  householdType: "not_sure",
  applicantCitizenship: "not_sure",
  coApplicantCitizenship: "not_sure",
  age: null,
  monthlyHouseholdIncome: null,
  ownsHdb: "not_sure",
  hdbMopStatus: "not_sure",
  privatePropertyStatus: "not_sure",
  disposedPrivatePropertyMonthsAgo: null,
  inheritedHdb: "not_sure",
};

export const MAX_ASSESSMENT_BODY_BYTES = 10_000;

export const EDUCATIONAL_DISCLAIMER =
  "Educational preliminary guidance only. HOMIE is not HDB, legal, financial, tax, conveyancing, or estate advice. Check the cited official sources and obtain case-specific confirmation where needed.";
