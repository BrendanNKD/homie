import { readFile } from "node:fs/promises";
import process from "node:process";

const file = process.argv[2] ?? ".env.local";
const text = await readFile(file, "utf8");
const values = new Map();

for (const rawLine of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
  const line = rawLine.trim();
  if (!line || line.startsWith("#") || !line.includes("=")) continue;
  const separator = line.indexOf("=");
  const key = line.slice(0, separator).trim();
  let value = line.slice(separator + 1).trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    value = value.slice(1, -1);
  }
  values.set(key, value);
}

let valid = true;
for (const key of ["DATABASE_URL", "DIRECT_URL"]) {
  const value = values.get(key);
  try {
    if (!value) throw new Error("missing");
    const parsed = new URL(value);
    if (!["postgres:", "postgresql:"].includes(parsed.protocol) || !parsed.hostname) {
      throw new Error("invalid");
    }
    const placeholder = !parsed.password || /\[.*password.*\]|<.*password.*>/i.test(parsed.password);
    if (placeholder) throw new Error("placeholder");
    const endpoint = parsed.hostname.includes("pooler.supabase.com") ? "pooler" : parsed.hostname.endsWith("supabase.co") ? "direct" : "other";
    console.log(`${key}=set protocol=${parsed.protocol.slice(0, -1)} port=${parsed.port || "default"} sslmode=${parsed.searchParams.get("sslmode") ?? "absent"} endpoint=${endpoint} credentials=complete`);
  } catch {
    valid = false;
    console.log(`${key}=missing_or_invalid`);
  }
}

process.exitCode = valid ? 0 : 1;
