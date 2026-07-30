import "server-only";

import { createHash } from "node:crypto";

import type { AssessmentRequest } from "@/lib/contracts/assessment";
import { OllamaClient } from "@/lib/ollama";
import type {
  EvidenceChunk,
  PolicyVaultSnapshot,
} from "@/lib/vault";

const MAX_RESULTS = 8;
const EMBEDDING_BATCH_SIZE = 64;
const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "can",
  "do",
  "for",
  "from",
  "happen",
  "how",
  "i",
  "if",
  "in",
  "is",
  "it",
  "may",
  "my",
  "of",
  "on",
  "or",
  "own",
  "the",
  "to",
  "what",
  "when",
  "which",
  "with",
]);

type RankedChunk = {
  chunk: EvidenceChunk;
  lexicalScore: number;
  semanticScore?: number;
  score: number;
};

export type RetrievalResult = {
  evidence: EvidenceChunk[];
  mode: "hybrid" | "lexical";
};

type EmbeddingCache = {
  key: string;
  embeddings: number[][];
};

let embeddingCache: EmbeddingCache | undefined;
let pendingCorpusEmbeddings:
  | { key: string; promise: Promise<number[][]> }
  | undefined;

export async function retrieveEvidence(
  request: AssessmentRequest,
  vault: PolicyVaultSnapshot,
  ollama: OllamaClient,
  options: { useEmbeddings: boolean } = { useEmbeddings: true },
): Promise<RetrievalResult> {
  const query = buildSearchQuery(request);
  const lexicalRanking = rankLexically(query, vault.chunks);

  if (!options.useEmbeddings) {
    return {
      evidence: selectDiverseEvidence(lexicalRanking, true),
      mode: "lexical",
    };
  }

  try {
    const [queryEmbedding] = await ollama.embed([query.slice(0, 4_000)]);
    if (!queryEmbedding) {
      throw new Error("Embedding response omitted the query vector.");
    }

    const corpusEmbeddings = await getCorpusEmbeddings(vault.chunks, ollama);
    const hybridRanking = lexicalRanking.map((candidate, index) => {
      const embedding = corpusEmbeddings[index];
      const semanticScore = embedding
        ? Math.max(0, cosineSimilarity(queryEmbedding, embedding))
        : 0;
      return {
        ...candidate,
        semanticScore,
        score: candidate.lexicalScore * 0.55 + semanticScore * 0.45,
      };
    });

    return {
      evidence: selectDiverseEvidence(hybridRanking, false),
      mode: "hybrid",
    };
  } catch {
    return {
      evidence: selectDiverseEvidence(lexicalRanking, true),
      mode: "lexical",
    };
  }
}

function rankLexically(
  query: string,
  chunks: EvidenceChunk[],
): RankedChunk[] {
  const queryTokens = tokenise(query);
  const documentTokens = chunks.map((chunk) => tokenise(chunk.searchText));
  const documentFrequency = new Map<string, number>();

  for (const tokens of documentTokens) {
    for (const token of new Set(tokens)) {
      documentFrequency.set(token, (documentFrequency.get(token) ?? 0) + 1);
    }
  }

  const rawScores = documentTokens.map((tokens, index) => {
    const termFrequency = new Map<string, number>();
    for (const token of tokens) {
      termFrequency.set(token, (termFrequency.get(token) ?? 0) + 1);
    }

    let score = 0;
    for (const queryToken of queryTokens) {
      const frequency = termFrequency.get(queryToken) ?? 0;
      if (frequency === 0) {
        continue;
      }
      const inverseDocumentFrequency = Math.log(
        1 + chunks.length / (1 + (documentFrequency.get(queryToken) ?? 0)),
      );
      score += (1 + Math.log(frequency)) * inverseDocumentFrequency;
    }

    const chunk = chunks[index];
    if (chunk) {
      const headingTokens = new Set(
        tokenise(`${chunk.noteTitle} ${chunk.section}`),
      );
      score +=
        queryTokens.filter((token) => headingTokens.has(token)).length * 1.25;
    }

    return score;
  });

  const maximum = Math.max(...rawScores, 0);
  return chunks.map((chunk, index) => {
    const lexicalScore =
      maximum > 0 ? (rawScores[index] ?? 0) / maximum : 0;
    return {
      chunk,
      lexicalScore,
      score: lexicalScore,
    };
  });
}

function selectDiverseEvidence(
  ranking: RankedChunk[],
  requireLexicalMatch: boolean,
): EvidenceChunk[] {
  const selected: EvidenceChunk[] = [];
  const noteIds = new Set<string>();

  for (const candidate of [...ranking].sort((left, right) => right.score - left.score)) {
    if (
      selected.length >= MAX_RESULTS ||
      noteIds.has(candidate.chunk.noteId) ||
      (requireLexicalMatch && candidate.lexicalScore <= 0)
    ) {
      continue;
    }

    selected.push(candidate.chunk);
    noteIds.add(candidate.chunk.noteId);
  }

  return selected;
}

async function getCorpusEmbeddings(
  chunks: EvidenceChunk[],
  ollama: OllamaClient,
): Promise<number[][]> {
  const key = createHash("sha256")
    .update(ollama.config.embeddingModel)
    .update("\u0000")
    .update(
      chunks
        .map((chunk) => `${chunk.id}\u0000${chunk.searchText}`)
        .join("\u0001"),
    )
    .digest("hex");

  if (embeddingCache?.key === key) {
    return embeddingCache.embeddings;
  }
  if (pendingCorpusEmbeddings?.key === key) {
    return pendingCorpusEmbeddings.promise;
  }

  const promise = embedCorpusInBatches(chunks, ollama);
  pendingCorpusEmbeddings = { key, promise };

  try {
    const embeddings = await promise;
    embeddingCache = { key, embeddings };
    return embeddings;
  } finally {
    if (pendingCorpusEmbeddings?.key === key) {
      pendingCorpusEmbeddings = undefined;
    }
  }
}

async function embedCorpusInBatches(
  chunks: EvidenceChunk[],
  ollama: OllamaClient,
): Promise<number[][]> {
  const embeddings: number[][] = [];

  for (let offset = 0; offset < chunks.length; offset += EMBEDDING_BATCH_SIZE) {
    const batch = chunks
      .slice(offset, offset + EMBEDDING_BATCH_SIZE)
      .map((chunk) => chunk.searchText.slice(0, 4_000));
    embeddings.push(...(await ollama.embed(batch)));
  }

  return embeddings;
}

function cosineSimilarity(left: number[], right: number[]): number {
  if (left.length !== right.length || left.length === 0) {
    return 0;
  }

  let dotProduct = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;

  for (let index = 0; index < left.length; index += 1) {
    const leftValue = left[index] ?? 0;
    const rightValue = right[index] ?? 0;
    dotProduct += leftValue * rightValue;
    leftMagnitude += leftValue * leftValue;
    rightMagnitude += rightValue * rightValue;
  }

  const denominator = Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude);
  return denominator > 0 ? dotProduct / denominator : 0;
}

function buildSearchQuery(request: AssessmentRequest): string {
  const { situation } = request;
  const context: string[] = [request.question];

  const housingTerms = {
    bto: "BTO new flat HFE eligibility application",
    resale_hdb: "HDB resale flat eligibility wait-out",
    private_property:
      "acquire private residential property while retaining HDB MOP",
    inherit_hdb: "inheritance HDB retention manner of holding estate",
    not_sure: "",
  }[situation.housingOption] ?? "";
  context.push(housingTerms);

  if (situation.householdType !== "not_sure") {
    context.push(`${situation.householdType} household eligibility`);
  }
  if (situation.applicantCitizenship !== "not_sure") {
    context.push(`${situation.applicantCitizenship} citizenship applicant`);
  }
  if (situation.coApplicantCitizenship !== "not_sure") {
    context.push(
      `${situation.coApplicantCitizenship} citizenship co-applicant`,
    );
  }
  if (situation.age !== null) {
    context.push("age eligibility");
  }
  if (situation.monthlyHouseholdIncome !== null) {
    context.push("monthly household income ceiling");
  }
  if (situation.ownsHdb === "yes") {
    context.push("existing HDB flat owner");
  }
  if (situation.hdbMopStatus === "not_met") {
    context.push("minimum occupation period MOP not met");
  } else if (situation.hdbMopStatus === "met") {
    context.push("minimum occupation period MOP met");
  }
  if (situation.privatePropertyStatus === "currently_owns") {
    context.push("owns private residential property");
  } else if (situation.privatePropertyStatus === "disposed") {
    context.push("disposed former private residential property");
  } else if (situation.privatePropertyStatus === "never_owned") {
    context.push("never owned private residential property");
  }
  if (situation.disposedPrivatePropertyMonthsAgo !== null) {
    context.push("disposed private property wait-out period months");
  }
  if (situation.inheritedHdb === "yes") {
    context.push("inherited HDB estate beneficiary retention");
  }

  return context.filter(Boolean).join("\n");
}

function tokenise(value: string): string[] {
  return (
    value
      .normalize("NFKC")
      .toLowerCase()
      .replace(/build[\s-]*to[\s-]*order/g, " bto ")
      .replace(/minimum occupation period/g, " mop ")
      .match(/[\p{Letter}\p{Number}]+/gu) ?? []
  ).filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}
