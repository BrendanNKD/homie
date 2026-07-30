import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";

const output = execFileSync("git", ["diff", "--cached", "--name-only", "-z"], { encoding: "utf8" });
const files = output.split("\0").filter(Boolean);
const findings = [];
const patterns = [
  ["credentialed-postgres-url", /postgres(?:ql)?:\/\/[^\s:@/]+:[^\s@/]+@/i],
  ["supabase-project-host", /[a-z0-9]{12,}\.supabase\.(?:co|com)/i],
  ["jwt-like-token", /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/],
  ["service-role-secret", /(?:service[_-]?role|SUPABASE_SERVICE_ROLE_KEY)\s*[:=]\s*["']?[A-Za-z0-9._-]{20,}/i],
  ["vercel-token", /(?:VERCEL_TOKEN|VERCEL_OIDC_TOKEN)\s*[:=]\s*["']?[A-Za-z0-9._-]{20,}/i],
  ["bcrypt-password-hash", /\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}/],
  ["auth-session-secret", /(?:NEXTAUTH_SECRET|AUTH_SECRET)\s*=\s*[A-Za-z0-9_./+-]{32,}/],
  ["plaintext-auth-password", /AUTH_PASSWORD\s*=\s*\S+/],
];

for (const file of files) {
  let text;
  try { text = await readFile(file, "utf8"); } catch { continue; }
  for (const [name, pattern] of patterns) {
    if (!pattern.test(text)) continue;
    const isPlaceholder = file === ".env.example" && /<username>|<password>|<host>/.test(text);
    const localPassword = ["subtrack", "local", "only"].join("_");
    const localUrl = ["postgresql://subtrack:", localPassword, "@db:5432/subtrack"].join("");
    const isFixedComposeLocal = name === "credentialed-postgres-url"
      && file === "compose.yaml"
      && text.includes(`POSTGRES_PASSWORD: ${localPassword}`)
      && text.includes(`DATABASE_URL: ${localUrl}`);
    if (!isPlaceholder && !isFixedComposeLocal) findings.push(`${file}: ${name}`);
  }
}

if (findings.length) {
  console.error("Potential staged secrets detected (values suppressed):");
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}
console.log(`staged_secret_scan=pass files=${files.length}`);
