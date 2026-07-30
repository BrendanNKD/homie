import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { canonicalMigrationContent } from "../../scripts/lib/migration-content.mjs";

test("migration checksums are stable across LF, CRLF, and CR checkouts", () => {
  const lf = "BEGIN;\nSELECT 1;\nCOMMIT;\n";
  const crlf = lf.replaceAll("\n", "\r\n");
  const cr = lf.replaceAll("\n", "\r");
  const checksum = (value: string) => createHash("sha256").update(canonicalMigrationContent(value)).digest("hex");

  assert.equal(canonicalMigrationContent(crlf), lf);
  assert.equal(canonicalMigrationContent(cr), lf);
  assert.equal(checksum(crlf), checksum(lf));
  assert.equal(checksum(cr), checksum(lf));
});
