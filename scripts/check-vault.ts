import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";

import matter from "gray-matter";

import { getSingaporeDate } from "../src/lib/policy/date";
import { loadVaultFromPath } from "../src/lib/vault/loader";
import {
  domainNoteFrontmatterSchema,
  engineeringNoteFrontmatterSchema,
} from "../src/lib/vault/schema";
import type { DomainNoteFrontmatter } from "../src/lib/vault/schema";

type Network = "domain" | "engineering";

type CheckedNote = {
  id: string;
  network: Network;
  relativeName: string;
  lookupNames: string[];
  raw: string;
  markdown: string;
  reviewDue?: string;
  domain?: {
    noteType: DomainNoteFrontmatter["note_type"];
    status: DomainNoteFrontmatter["status"];
    policyStatus: DomainNoteFrontmatter["policy_status"];
    sourceUrl: string;
    effectiveFrom?: string;
    effectiveTo?: string;
    supersedes: string[];
    supersededBy: string[];
  };
};

const vaultRoot = path.resolve(process.env.POLICY_VAULT_PATH?.trim() || "./vault");

async function main(): Promise<void> {
  const [domainFiles, engineeringFiles] = await Promise.all([
    discoverMarkdownFiles(path.join(vaultRoot, "domain")),
    discoverMarkdownFiles(path.join(vaultRoot, "engineering")),
  ]);

  const notes = (
    await Promise.all([
      ...domainFiles.map((filePath) => checkNote(filePath, "domain")),
      ...engineeringFiles.map((filePath) =>
        checkNote(filePath, "engineering"),
      ),
    ])
  ).flat();

  assertUniqueIds(notes);
  assertWikiLinksStayInsideNetwork(notes);
  assertRetrievablePolicySources(notes);
  assertSupersessionRelationships(notes);

  const snapshot = await loadVaultFromPath(vaultRoot);
  await Promise.all([
    assertCanvasCoversNetwork(
      path.join(vaultRoot, "Domain Knowledge Network.canvas"),
      domainFiles,
      "domain",
    ),
    assertCanvasCoversNetwork(
      path.join(vaultRoot, "Engineering Knowledge Network.canvas"),
      engineeringFiles,
      "engineering",
    ),
    access(path.join(vaultRoot, "domain", "00 Domain Knowledge Map.md")),
    access(path.join(vaultRoot, "engineering", "00 Engineering Context Map.md")),
  ]);

  const today = getSingaporeDate();
  const staleNotes = notes.filter(
    (note) => note.network === "domain" && note.reviewDue && note.reviewDue < today,
  );

  if (staleNotes.length > 0) {
    const names = staleNotes.map((note) => note.relativeName).join(", ");
    console.warn(
      `Vault warning: ${staleNotes.length} domain note(s) are past review_due: ${names}`,
    );
  }

  const publishedCount = snapshot.notes.length;
  const excludedCount = domainFiles.length - publishedCount;
  console.log(
    `Vault OK: ${publishedCount} published policy notes, ${snapshot.chunks.length} evidence chunks, ${excludedCount} non-current note(s) excluded, ${engineeringFiles.length} engineering notes isolated.`,
  );
}

async function checkNote(
  filePath: string,
  network: Network,
): Promise<CheckedNote[]> {
  const raw = await readFile(filePath, "utf8");
  const parsed = matter(raw);
  const schema =
    network === "domain"
      ? domainNoteFrontmatterSchema
      : engineeringNoteFrontmatterSchema;
  const result = schema.safeParse(parsed.data);
  const relativeName = path
    .relative(vaultRoot, filePath)
    .split(path.sep)
    .join("/");

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "frontmatter"}: ${issue.message}`)
      .join("; ");
    throw new Error(`${relativeName}: ${details}`);
  }

  const titleMatch = /^#\s+(.+?)\s*$/m.exec(parsed.content);
  if (!titleMatch?.[1]) {
    throw new Error(`${relativeName}: missing level-one title`);
  }

  const relativeWithinNetwork = path
    .relative(path.join(vaultRoot, network), filePath)
    .split(path.sep)
    .join("/")
    .replace(/\.md$/i, "");
  const basename = path.basename(filePath, path.extname(filePath));
  const domainData =
    network === "domain"
      ? (result.data as DomainNoteFrontmatter)
      : undefined;

  return [
    {
      id: result.data.id,
      network,
      relativeName,
      lookupNames: [
        relativeWithinNetwork.toLowerCase(),
        basename.toLowerCase(),
        titleMatch[1].trim().toLowerCase(),
      ],
      raw,
      markdown: parsed.content,
      reviewDue:
        domainData?.review_due,
      domain: domainData
        ? {
            noteType: domainData.note_type,
            status: domainData.status,
            policyStatus: domainData.policy_status,
            sourceUrl: domainData.source_url,
            effectiveFrom: domainData.effective_from,
            effectiveTo: domainData.effective_to,
            supersedes: domainData.supersedes ?? [],
            supersededBy: domainData.superseded_by ?? [],
          }
        : undefined,
    },
  ];
}

async function discoverMarkdownFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry): Promise<string[]> => {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        return discoverMarkdownFiles(entryPath);
      }
      return entry.isFile() && entry.name.toLowerCase().endsWith(".md")
        ? [entryPath]
        : [];
    }),
  );

  return nested.flat().sort();
}

function assertUniqueIds(notes: CheckedNote[]): void {
  const seen = new Map<string, string>();
  for (const note of notes) {
    const existing = seen.get(note.id);
    if (existing) {
      throw new Error(
        `Duplicate vault id "${note.id}" in ${existing} and ${note.relativeName}`,
      );
    }
    seen.set(note.id, note.relativeName);
  }
}

function assertWikiLinksStayInsideNetwork(notes: CheckedNote[]): void {
  const lookup = new Map<string, CheckedNote[]>();
  for (const note of notes) {
    for (const name of note.lookupNames) {
      const matches = lookup.get(name) ?? [];
      matches.push(note);
      lookup.set(name, matches);
    }
  }

  for (const note of notes) {
    for (const target of extractWikiLinks(note.raw)) {
      const normalisedTarget = target
        .split("|", 1)[0]
        ?.split("#", 1)[0]
        ?.trim()
        .replace(/\.md$/i, "")
        .replaceAll("\\", "/")
        .toLowerCase();

      if (!normalisedTarget) {
        continue;
      }

      const basename = normalisedTarget.split("/").at(-1) ?? normalisedTarget;
      const matches = [
        ...(lookup.get(normalisedTarget) ?? []),
        ...(lookup.get(basename) ?? []),
      ].filter(
        (candidate, index, values) =>
          values.findIndex(
            (value) => value.relativeName === candidate.relativeName,
          ) === index,
      );
      const sameNetwork = matches.filter(
        (candidate) => candidate.network === note.network,
      );

      if (sameNetwork.length === 1) {
        continue;
      }
      if (sameNetwork.length > 1) {
        throw new Error(
          `${note.relativeName}: wiki link [[${target}]] is ambiguous`,
        );
      }
      if (matches.length > 0) {
        throw new Error(
          `${note.relativeName}: cross-network wiki link [[${target}]] is forbidden`,
        );
      }
      throw new Error(
        `${note.relativeName}: wiki link [[${target}]] does not resolve`,
      );
    }
  }
}

function extractWikiLinks(markdown: string): string[] {
  return [...markdown.matchAll(/\[\[([^\]]+)\]\]/g)]
    .map((match) => match[1]?.trim())
    .filter((target): target is string => Boolean(target));
}

function assertRetrievablePolicySources(notes: CheckedNote[]): void {
  const retrievablePolicies = notes.filter(
    (
      note,
    ): note is CheckedNote & {
      domain: NonNullable<CheckedNote["domain"]>;
    } =>
      note.domain?.noteType === "policy_rule" &&
      note.domain.status === "published",
  );

  for (const note of retrievablePolicies) {
    const sourceSection = extractSourceSection(note.markdown);
    if (!sourceSection) {
      throw new Error(
        `${note.relativeName}: retrievable policy_rule requires one "## Sources" section`,
      );
    }

    const sourceUrls = extractMarkdownHttpsLinks(sourceSection);
    const allMarkdownUrls = extractMarkdownHttpsLinks(note.markdown);
    if (sourceUrls.length !== 1 || allMarkdownUrls.length !== 1) {
      throw new Error(
        `${note.relativeName}: retrievable policy_rule must contain exactly one Markdown source link`,
      );
    }

    if (sourceUrls[0] !== note.domain.sourceUrl) {
      throw new Error(
        `${note.relativeName}: Markdown source URL must exactly match frontmatter source_url`,
      );
    }
  }
}

function extractSourceSection(markdown: string): string | undefined {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  let sourceHeadingCount = 0;
  let collecting = false;
  const sourceLines: string[] = [];

  for (const line of lines) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      const isSources = heading[1]?.trim().toLowerCase() === "sources";
      if (isSources) {
        sourceHeadingCount += 1;
        collecting = true;
      } else if (collecting) {
        collecting = false;
      }
      continue;
    }

    if (collecting) {
      sourceLines.push(line);
    }
  }

  return sourceHeadingCount === 1 ? sourceLines.join("\n") : undefined;
}

function extractMarkdownHttpsLinks(markdown: string): string[] {
  return [...markdown.matchAll(/(?<!!)\[[^\]]+\]\((https:\/\/[^\s)]+)\)/g)]
    .map((match) => match[1])
    .filter((url): url is string => Boolean(url));
}

function assertSupersessionRelationships(notes: CheckedNote[]): void {
  const domainNotes = notes.filter(
    (note): note is CheckedNote & { domain: NonNullable<CheckedNote["domain"]> } =>
      note.domain !== undefined,
  );
  const byId = new Map(domainNotes.map((note) => [note.id, note]));

  for (const note of domainNotes) {
    assertNoDuplicateTargets(note, "supersedes", note.domain.supersedes);
    assertNoDuplicateTargets(
      note,
      "superseded_by",
      note.domain.supersededBy,
    );

    for (const predecessorId of note.domain.supersedes) {
      const predecessor = getPolicyRelationTarget(
        note,
        predecessorId,
        "supersedes",
        byId,
      );
      if (!predecessor.domain.supersededBy.includes(note.id)) {
        throw new Error(
          `${note.relativeName}: supersedes "${predecessorId}" is not reciprocal`,
        );
      }
      assertContiguousBoundary(note, predecessor);
    }

    for (const successorId of note.domain.supersededBy) {
      const successor = getPolicyRelationTarget(
        note,
        successorId,
        "superseded_by",
        byId,
      );
      if (!successor.domain.supersedes.includes(note.id)) {
        throw new Error(
          `${note.relativeName}: superseded_by "${successorId}" is not reciprocal`,
        );
      }
    }
  }
}

function assertNoDuplicateTargets(
  note: CheckedNote,
  relationship: "supersedes" | "superseded_by",
  targets: string[],
): void {
  if (new Set(targets).size !== targets.length) {
    throw new Error(
      `${note.relativeName}: ${relationship} contains a duplicate target`,
    );
  }
}

function getPolicyRelationTarget(
  note: CheckedNote,
  targetId: string,
  relationship: "supersedes" | "superseded_by",
  byId: Map<
    string,
    CheckedNote & { domain: NonNullable<CheckedNote["domain"]> }
  >,
): CheckedNote & { domain: NonNullable<CheckedNote["domain"]> } {
  if (targetId === note.id) {
    throw new Error(
      `${note.relativeName}: ${relationship} cannot target itself`,
    );
  }

  const target = byId.get(targetId);
  if (!target) {
    throw new Error(
      `${note.relativeName}: ${relationship} target "${targetId}" does not exist in the domain network`,
    );
  }
  if (target.domain.noteType !== "policy_rule") {
    throw new Error(
      `${note.relativeName}: ${relationship} target "${targetId}" must be a policy_rule`,
    );
  }

  return target;
}

function assertContiguousBoundary(
  successor: CheckedNote & {
    domain: NonNullable<CheckedNote["domain"]>;
  },
  predecessor: CheckedNote & {
    domain: NonNullable<CheckedNote["domain"]>;
  },
): void {
  if (predecessor.domain.policyStatus !== "superseded") {
    throw new Error(
      `${successor.relativeName}: supersedes target "${predecessor.id}" must have policy_status "superseded"`,
    );
  }
  if (successor.domain.policyStatus === "superseded") {
    throw new Error(
      `${successor.relativeName}: a superseding note cannot itself have policy_status "superseded"`,
    );
  }
  if (!predecessor.domain.effectiveTo || !successor.domain.effectiveFrom) {
    throw new Error(
      `${successor.relativeName}: supersession with "${predecessor.id}" requires predecessor effective_to and successor effective_from`,
    );
  }

  const expectedEffectiveFrom = addOneDay(predecessor.domain.effectiveTo);
  if (successor.domain.effectiveFrom !== expectedEffectiveFrom) {
    throw new Error(
      `${successor.relativeName}: effective_from must be ${expectedEffectiveFrom}, one day after ${predecessor.relativeName} effective_to`,
    );
  }
}

function addOneDay(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

async function assertCanvasCoversNetwork(
  canvasPath: string,
  markdownFiles: string[],
  network: Network,
): Promise<void> {
  const relativeCanvasName = path
    .relative(vaultRoot, canvasPath)
    .split(path.sep)
    .join("/");
  const raw = await readFile(canvasPath, "utf8");
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`${relativeCanvasName}: invalid JSON`);
  }

  if (
    !isRecord(parsed) ||
    !Array.isArray(parsed.nodes) ||
    !Array.isArray(parsed.edges)
  ) {
    throw new Error(
      `${relativeCanvasName}: expected canvas nodes and edges arrays`,
    );
  }

  const nodeIds = new Set<string>();
  const canvasFiles = new Set<string>();
  for (const [index, node] of parsed.nodes.entries()) {
    if (!isRecord(node) || typeof node.id !== "string" || !node.id) {
      throw new Error(`${relativeCanvasName}: node ${index} has no valid id`);
    }
    if (nodeIds.has(node.id)) {
      throw new Error(
        `${relativeCanvasName}: duplicate node id "${node.id}"`,
      );
    }
    nodeIds.add(node.id);

    if (node.type !== "file") {
      continue;
    }
    if (typeof node.file !== "string" || !node.file) {
      throw new Error(
        `${relativeCanvasName}: file node "${node.id}" has no file`,
      );
    }

    const normalisedFile = node.file.replaceAll("\\", "/");
    if (
      normalisedFile.startsWith("/") ||
      normalisedFile.split("/").includes("..")
    ) {
      throw new Error(
        `${relativeCanvasName}: file node "${node.id}" has an unsafe path`,
      );
    }
    if (canvasFiles.has(normalisedFile)) {
      throw new Error(
        `${relativeCanvasName}: duplicate file node "${normalisedFile}"`,
      );
    }
    canvasFiles.add(normalisedFile);
  }

  const expectedFiles = new Set(
    markdownFiles.map((filePath) =>
      path.relative(vaultRoot, filePath).split(path.sep).join("/"),
    ),
  );
  const missingFiles = [...expectedFiles].filter(
    (filePath) => !canvasFiles.has(filePath),
  );
  const unexpectedMarkdownFiles = [...canvasFiles].filter(
    (filePath) =>
      filePath.toLowerCase().endsWith(".md") &&
      (!filePath.startsWith(`${network}/`) || !expectedFiles.has(filePath)),
  );

  if (missingFiles.length > 0) {
    throw new Error(
      `${relativeCanvasName}: missing note node(s): ${missingFiles.join(", ")}`,
    );
  }
  if (unexpectedMarkdownFiles.length > 0) {
    throw new Error(
      `${relativeCanvasName}: unexpected or cross-network note node(s): ${unexpectedMarkdownFiles.join(", ")}`,
    );
  }

  const edgeIds = new Set<string>();
  const connectedNodeIds = new Set<string>();
  for (const [index, edge] of parsed.edges.entries()) {
    if (
      !isRecord(edge) ||
      typeof edge.id !== "string" ||
      !edge.id ||
      typeof edge.fromNode !== "string" ||
      typeof edge.toNode !== "string"
    ) {
      throw new Error(`${relativeCanvasName}: edge ${index} is invalid`);
    }
    if (edgeIds.has(edge.id)) {
      throw new Error(
        `${relativeCanvasName}: duplicate edge id "${edge.id}"`,
      );
    }
    edgeIds.add(edge.id);
    if (!nodeIds.has(edge.fromNode) || !nodeIds.has(edge.toNode)) {
      throw new Error(
        `${relativeCanvasName}: edge "${edge.id}" has a missing endpoint`,
      );
    }
    connectedNodeIds.add(edge.fromNode);
    connectedNodeIds.add(edge.toNode);
  }

  const isolatedFileNodes = parsed.nodes.flatMap((node) =>
    isRecord(node) &&
    node.type === "file" &&
    typeof node.id === "string" &&
    !connectedNodeIds.has(node.id)
      ? [node.id]
      : [],
  );
  if (isolatedFileNodes.length > 0) {
    throw new Error(
      `${relativeCanvasName}: isolated file node(s): ${isolatedFileNodes.join(", ")}`,
    );
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown vault error";
  console.error(`Vault check failed: ${message}`);
  process.exitCode = 1;
});
