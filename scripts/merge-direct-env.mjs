import { readFile, writeFile } from "node:fs/promises";
import process from "node:process";

const [sourcePath, targetPath = ".env.local"] = process.argv.slice(2);
if (!sourcePath) {
  console.error("Usage: node scripts/merge-direct-env.mjs <source-env> [target-env]");
  process.exit(1);
}

function parse(text) {
  const values = new Map();
  for (const rawLine of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const separator = line.indexOf("=");
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    values.set(key, value);
  }
  return values;
}

const source = parse(await readFile(sourcePath, "utf8"));
const directUrl = source.get("DIRECT_URL");
if (!directUrl) {
  console.error("Merge blocked: source DIRECT_URL is missing.");
  process.exit(1);
}
const parsed = new URL(directUrl);
if (!["postgres:", "postgresql:"].includes(parsed.protocol) || !parsed.hostname || !parsed.password) {
  console.error("Merge blocked: source DIRECT_URL is invalid or incomplete.");
  process.exit(1);
}

let target = "";
try { target = await readFile(targetPath, "utf8"); } catch { target = ""; }
const preserved = target.split(/\r?\n/).filter((line) => !/^\s*(DATABASE_URL|DIRECT_URL)\s*=/.test(line));
preserved.push(`DATABASE_URL=${directUrl}`, `DIRECT_URL=${directUrl}`, "");
await writeFile(targetPath, preserved.join("\n"), { encoding: "utf8", mode: 0o600 });
console.log("Merged DATABASE_URL and DIRECT_URL into ignored environment file; values redacted.");
