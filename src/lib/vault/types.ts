import type { DomainNoteFrontmatter } from "@/lib/vault/schema";

export type PolicyNote = {
  filePath: string;
  title: string;
  body: string;
  metadata: DomainNoteFrontmatter;
};

export type EvidenceChunk = {
  id: string;
  noteId: string;
  noteTitle: string;
  section: string;
  content: string;
  searchText: string;
  sourceAgency: string;
  sourceTitle: string;
  sourceUrl: string;
  effectiveAsOf: string;
  lastVerified: string;
  reviewDue: string;
  policyStatus: DomainNoteFrontmatter["policy_status"];
  humanReviewRequired: boolean;
  supersedes: string[];
  supersededBy: string[];
};

export type PolicyVaultSnapshot = {
  notes: PolicyNote[];
  chunks: EvidenceChunk[];
  latestVerificationDate: string;
  loadedAt: number;
};
