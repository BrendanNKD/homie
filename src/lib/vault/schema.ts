import { z } from "zod";

const isoDate = z.preprocess(
  (value) =>
    value instanceof Date ? value.toISOString().slice(0, 10) : value,
  z.iso.date(),
);

const officialSourceUrlSchema = z
  .url()
  .max(2_048)
  .refine(isAllowedOfficialUrl, {
    message: "Source URL must use HTTPS on an allowlisted Singapore government host.",
  });

export const domainNoteFrontmatterSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,119}$/),
    network: z.literal("domain"),
    note_type: z.enum(["policy_rule", "guidance", "map"]),
    status: z.enum(["published", "future", "superseded"]),
    jurisdiction: z.literal("SG"),
    authority: z.string().min(2).max(160),
    effective_as_of: isoDate,
    last_verified: isoDate,
    review_due: isoDate,
    policy_status: z.enum(["current", "future", "superseded"]),
    source_title: z.string().min(2).max(300),
    source_url: officialSourceUrlSchema,
    tags: z.array(z.string().min(1).max(100)).min(1).max(40),
    published_on: isoDate.optional(),
    effective_from: isoDate.optional(),
    effective_event: z.string().min(3).max(240).optional(),
    effective_to: isoDate.optional(),
    topics: z.array(z.string().min(1).max(100)).max(40).optional(),
    aliases: z.array(z.string().min(1).max(160)).max(40).optional(),
    related: z.array(z.string().min(1).max(240)).max(40).optional(),
    supersedes: z.array(z.string().min(1).max(120)).max(20).optional(),
    superseded_by: z.array(z.string().min(1).max(120)).max(20).optional(),
    human_review_required: z.boolean().optional(),
  })
  .strict()
  .superRefine((value, context) => {
    const expectedStatus = {
      current: "published",
      future: "future",
      superseded: "superseded",
    }[value.policy_status];

    if (value.status !== expectedStatus) {
      context.addIssue({
        code: "custom",
        path: ["status"],
        message: `status must be "${expectedStatus}" when policy_status is "${value.policy_status}".`,
      });
    }

    if (!value.tags.includes("network/domain")) {
      context.addIssue({
        code: "custom",
        path: ["tags"],
        message: 'Domain notes must include the "network/domain" tag.',
      });
    }

    if (
      value.effective_from &&
      value.effective_from > value.effective_as_of
    ) {
      context.addIssue({
        code: "custom",
        path: ["effective_from"],
        message: "effective_from cannot be after effective_as_of.",
      });
    }

    if (
      value.effective_from &&
      value.effective_to &&
      value.effective_to < value.effective_from
    ) {
      context.addIssue({
        code: "custom",
        path: ["effective_to"],
        message: "effective_to cannot be before effective_from.",
      });
    }

    if (
      value.policy_status === "future" &&
      !value.effective_from &&
      !value.effective_event
    ) {
      context.addIssue({
        code: "custom",
        path: ["effective_from"],
        message: "Future policies require effective_from or effective_event.",
      });
    }

    if (value.policy_status === "superseded" && !value.effective_to) {
      context.addIssue({
        code: "custom",
        path: ["effective_to"],
        message: "Superseded policies require effective_to.",
      });
    }
  });

export const engineeringNoteFrontmatterSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]{1,119}$/),
    network: z.literal("engineering"),
    note_type: z.string().min(2).max(80),
    status: z.string().min(2).max(40),
    last_updated: isoDate,
    tags: z.array(z.string().min(1).max(100)).min(1).max(40),
    related: z.array(z.string().min(1).max(240)).max(40).optional(),
  })
  .strict()
  .superRefine((value, context) => {
    if (!value.tags.includes("network/engineering")) {
      context.addIssue({
        code: "custom",
        path: ["tags"],
        message: 'Engineering notes must include the "network/engineering" tag.',
      });
    }
  });

export type DomainNoteFrontmatter = z.infer<
  typeof domainNoteFrontmatterSchema
>;

const OFFICIAL_HOSTS = [
  "gov.sg",
  "hdb.gov.sg",
  "cpf.gov.sg",
  "iras.gov.sg",
  "sla.gov.sg",
];

export function isAllowedOfficialUrl(value: string): boolean {
  try {
    const url = new URL(value);

    if (url.protocol !== "https:" || url.username || url.password) {
      return false;
    }

    const hostname = url.hostname.toLowerCase();
    return OFFICIAL_HOSTS.some(
      (host) => hostname === host || hostname.endsWith(`.${host}`),
    );
  } catch {
    return false;
  }
}
