import { lstat, readdir, readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";

import matter from "gray-matter";

import { getSingaporeDate } from "@/lib/policy/date";
import { chunkPolicyNote } from "@/lib/vault/chunker";
import { domainNoteFrontmatterSchema } from "@/lib/vault/schema";
import type { PolicyNote, PolicyVaultSnapshot } from "@/lib/vault/types";

const MAX_NOTE_BYTES = 256 * 1024;
const MAX_DOMAIN_NOTES = 256;
const MAX_TOTAL_NOTE_BYTES = 8 * 1024 * 1024;
const MAX_EVIDENCE_CHUNKS = 512;
const MAX_DIRECTORY_DEPTH = 6;
const MAX_DIRECTORY_ENTRIES = 1_024;

export async function loadVaultFromPath(
  vaultRoot: string,
): Promise<PolicyVaultSnapshot> {
  const resolvedRoot = path.resolve(
    /* turbopackIgnore: true */ vaultRoot,
  );
  const domainRoot = path.join(resolvedRoot, "domain");
  const [actualVaultRoot, domainRootStats] = await Promise.all([
    realpath(resolvedRoot),
    lstat(domainRoot),
  ]);
  if (domainRootStats.isSymbolicLink()) {
    throw new VaultValidationError("The vault/domain directory cannot be a symlink.");
  }

  const actualDomainRoot = await realpath(domainRoot);
  if (!isPathInside(actualDomainRoot, actualVaultRoot)) {
    throw new VaultValidationError("The vault/domain directory resolves outside the vault.");
  }
  const markdownFiles = await discoverMarkdownFiles(actualDomainRoot);

  if (markdownFiles.length === 0) {
    throw new VaultValidationError("The policy vault contains no domain notes.");
  }

  const noteStats = await Promise.all(markdownFiles.map((filePath) => stat(filePath)));
  const totalNoteBytes = noteStats.reduce(
    (total, fileStats) => total + fileStats.size,
    0,
  );
  if (totalNoteBytes > MAX_TOTAL_NOTE_BYTES) {
    throw new VaultValidationError(
      "The policy vault exceeds the aggregate domain-note size limit.",
    );
  }

  const allNotes = await Promise.all(
    markdownFiles.map((filePath) => parsePolicyNote(filePath, actualDomainRoot)),
  );
  assertUniqueNoteIds(allNotes);
  assertNoDueFuturePolicies(allNotes, getSingaporeDate());

  const notes = allNotes.filter((note) => note.metadata.status === "published");
  const chunks = notes.flatMap(chunkPolicyNote);

  if (chunks.length > MAX_EVIDENCE_CHUNKS) {
    throw new VaultValidationError(
      "The policy vault exceeds the evidence-chunk limit.",
    );
  }

  if (notes.length === 0 || chunks.length === 0) {
    throw new VaultValidationError(
      "The policy vault contains no retrievable published evidence.",
    );
  }

  assertUniqueChunkIds(chunks.map((chunk) => chunk.id));

  const latestVerificationDate = notes
    .map((note) => note.metadata.last_verified)
    .sort()
    .at(-1);

  if (!latestVerificationDate) {
    throw new VaultValidationError(
      "Published policy notes have no verification date.",
    );
  }

  return {
    notes,
    chunks,
    latestVerificationDate,
    loadedAt: Date.now(),
  };
}

export function resolvePolicyVaultPath(): string {
  const configuredPath = process.env.POLICY_VAULT_PATH?.trim() || "./vault";
  return path.resolve(
    /* turbopackIgnore: true */ process.cwd(),
    configuredPath,
  );
}

async function discoverMarkdownFiles(directory: string): Promise<string[]> {
  const files: string[] = [];
  await discoverInto(directory, 0, files);
  return files;
}

async function discoverInto(
  directory: string,
  depth: number,
  files: string[],
): Promise<void> {
  if (depth > MAX_DIRECTORY_DEPTH) {
    throw new VaultValidationError(
      "The vault/domain directory exceeds the nesting-depth limit.",
    );
  }

  const entries = await readdir(directory, { withFileTypes: true });
  if (entries.length > MAX_DIRECTORY_ENTRIES) {
    throw new VaultValidationError(
      "A vault/domain directory exceeds the entry-count limit.",
    );
  }

  for (const entry of entries.sort((left, right) =>
    left.name.localeCompare(right.name),
  )) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await discoverInto(entryPath, depth + 1, files);
      continue;
    }
    if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
      files.push(entryPath);
      if (files.length > MAX_DOMAIN_NOTES) {
        throw new VaultValidationError(
          "The policy vault exceeds the domain-note count limit.",
        );
      }
    }
  }
}

async function parsePolicyNote(
  filePath: string,
  domainRoot: string,
): Promise<PolicyNote> {
  const actualPath = await realpath(filePath);
  if (!isPathInside(actualPath, domainRoot)) {
    throw new VaultValidationError("A policy note resolves outside vault/domain.");
  }

  const fileStats = await stat(actualPath);
  if (fileStats.size > MAX_NOTE_BYTES) {
    throw new VaultValidationError(
      `${path.basename(actualPath)} exceeds the policy note size limit.`,
    );
  }

  const raw = await readFile(actualPath, "utf8");
  const parsed = matter(raw);
  const metadataResult = domainNoteFrontmatterSchema.safeParse(parsed.data);

  if (!metadataResult.success) {
    const detail = metadataResult.error.issues
      .map((issue) => `${issue.path.join(".") || "frontmatter"}: ${issue.message}`)
      .join("; ");
    throw new VaultValidationError(
      `${path.basename(actualPath)} has invalid frontmatter: ${detail}`,
    );
  }

  const today = getSingaporeDate();
  if (metadataResult.data.last_verified > today) {
    throw new VaultValidationError(
      `${path.basename(actualPath)} has a future last_verified date.`,
    );
  }
  if (
    metadataResult.data.status === "published" &&
    metadataResult.data.effective_as_of > today
  ) {
    throw new VaultValidationError(
      `${path.basename(actualPath)} is published before its effective_as_of date.`,
    );
  }

  const titleMatch = /^#\s+(.+?)\s*$/m.exec(parsed.content);
  if (!titleMatch?.[1]) {
    throw new VaultValidationError(
      `${path.basename(actualPath)} must contain a level-one title.`,
    );
  }

  return {
    filePath: actualPath,
    title: titleMatch[1].trim(),
    body: parsed.content.replace(/\u0000/g, "").trim(),
    metadata: metadataResult.data,
  };
}

function assertUniqueNoteIds(notes: PolicyNote[]): void {
  const seen = new Set<string>();
  for (const note of notes) {
    if (seen.has(note.metadata.id)) {
      throw new VaultValidationError(
        `Duplicate policy note id: ${note.metadata.id}`,
      );
    }
    seen.add(note.metadata.id);
  }
}

function assertUniqueChunkIds(chunkIds: string[]): void {
  const seen = new Set<string>();
  for (const chunkId of chunkIds) {
    if (seen.has(chunkId)) {
      throw new VaultValidationError(`Duplicate evidence id: ${chunkId}`);
    }
    seen.add(chunkId);
  }
}

function assertNoDueFuturePolicies(
  notes: PolicyNote[],
  today: string,
): void {
  const dueFutureNotes = notes.filter(
    (note) =>
      note.metadata.policy_status === "future" &&
      (note.metadata.review_due <= today ||
        (note.metadata.effective_from !== undefined &&
          note.metadata.effective_from <= today)),
  );

  if (dueFutureNotes.length === 0) {
    return;
  }

  const names = dueFutureNotes
    .map((note) => path.basename(note.filePath))
    .join(", ");
  throw new VaultValidationError(
    `Future policy note(s) require status review before use: ${names}`,
  );
}

function isPathInside(candidate: string, parent: string): boolean {
  const relative = path.relative(parent, candidate);
  return (
    relative === "" ||
    (!relative.startsWith("..") && !path.isAbsolute(relative))
  );
}

export class VaultValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "VaultValidationError";
  }
}
