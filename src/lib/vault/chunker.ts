import type { EvidenceChunk, PolicyNote } from "@/lib/vault/types";

const MAX_SECTION_CHARACTERS = 2_800;
const MAX_EXCERPT_CHARACTERS = 520;
const NON_EVIDENTIARY_SECTIONS = new Set([
  "facts the assistant needs",
  "related policies",
  "sources",
]);

type MarkdownSection = {
  heading: string;
  content: string;
};

export function chunkPolicyNote(note: PolicyNote): EvidenceChunk[] {
  if (note.metadata.note_type !== "policy_rule") {
    return [];
  }

  const sections = extractSections(note.body, note.title);
  const usedIds = new Map<string, number>();
  const chunks: EvidenceChunk[] = [];

  for (const section of sections) {
    if (NON_EVIDENTIARY_SECTIONS.has(section.heading.toLowerCase())) {
      continue;
    }

    const parts = splitLongSection(section.content);

    for (const [partIndex, part] of parts.entries()) {
      const sectionLabel =
        parts.length > 1
          ? `${section.heading} (part ${partIndex + 1})`
          : section.heading;
      const baseSlug = slugify(sectionLabel);
      const occurrence = (usedIds.get(baseSlug) ?? 0) + 1;
      usedIds.set(baseSlug, occurrence);
      const uniqueSlug =
        occurrence === 1 ? baseSlug : `${baseSlug}-${occurrence}`;
      const id = `${note.metadata.id}:${uniqueSlug}`;
      const content = normaliseWhitespace(part);

      if (!content) {
        continue;
      }

      chunks.push({
        id,
        noteId: note.metadata.id,
        noteTitle: note.title,
        section: sectionLabel,
        content,
        searchText: [
          note.title,
          sectionLabel,
          ...(note.metadata.topics ?? []),
          ...(note.metadata.aliases ?? []),
          content,
        ].join("\n"),
        sourceAgency: note.metadata.authority,
        sourceTitle: note.metadata.source_title,
        sourceUrl: note.metadata.source_url,
        effectiveAsOf: note.metadata.effective_as_of,
        lastVerified: note.metadata.last_verified,
        reviewDue: note.metadata.review_due,
        policyStatus: note.metadata.policy_status,
        humanReviewRequired: note.metadata.human_review_required ?? false,
        supersedes: note.metadata.supersedes ?? [],
        supersededBy: note.metadata.superseded_by ?? [],
      });
    }
  }

  return chunks;
}

export function createCitationExcerpt(content: string): string {
  const exactText = content.trim();

  if (exactText.length <= MAX_EXCERPT_CHARACTERS) {
    return exactText;
  }

  return exactText.slice(0, MAX_EXCERPT_CHARACTERS).trimEnd();
}

function extractSections(markdown: string, fallbackTitle: string): MarkdownSection[] {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const sections: MarkdownSection[] = [];
  let currentHeading = "Overview";
  let currentLines: string[] = [];
  let sawTitle = false;

  const flush = () => {
    const content = currentLines.join("\n").trim();
    if (content) {
      sections.push({ heading: currentHeading, content });
    }
    currentLines = [];
  };

  for (const line of lines) {
    const headingMatch = /^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (!headingMatch) {
      currentLines.push(line);
      continue;
    }

    const level = headingMatch[1]?.length ?? 1;
    const heading = stripMarkdown(headingMatch[2] ?? fallbackTitle);

    if (level === 1 && !sawTitle) {
      sawTitle = true;
      continue;
    }

    flush();
    currentHeading = heading || "Overview";
  }

  flush();
  return sections;
}

function splitLongSection(content: string): string[] {
  if (content.length <= MAX_SECTION_CHARACTERS) {
    return [content];
  }

  const paragraphs = content.split(/\n{2,}/);
  const parts: string[] = [];
  let current = "";

  const pushCurrent = () => {
    const trimmed = current.trim();
    if (trimmed) {
      parts.push(trimmed);
    }
    current = "";
  };

  for (const paragraph of paragraphs) {
    if (paragraph.length > MAX_SECTION_CHARACTERS) {
      pushCurrent();
      for (let offset = 0; offset < paragraph.length; offset += MAX_SECTION_CHARACTERS) {
        parts.push(paragraph.slice(offset, offset + MAX_SECTION_CHARACTERS));
      }
      continue;
    }

    const candidate = current ? `${current}\n\n${paragraph}` : paragraph;
    if (candidate.length > MAX_SECTION_CHARACTERS) {
      pushCurrent();
      current = paragraph;
    } else {
      current = candidate;
    }
  }

  pushCurrent();
  return parts;
}

function slugify(value: string): string {
  const slug = value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");

  return slug || "overview";
}

function normaliseWhitespace(value: string): string {
  return value.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").trim();
}

function stripMarkdown(value: string): string {
  return value
    .replace(/\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/g, "$1")
    .replace(/[*_`~]/g, "")
    .trim();
}
