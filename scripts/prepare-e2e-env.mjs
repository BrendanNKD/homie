import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";
import bcrypt from "bcryptjs";

const targetPath = process.argv[2] ?? ".env.e2e.local";
const password = randomBytes(24).toString("base64url");
const passwordHash = await bcrypt.hash(password, 6);
const secret = randomBytes(48).toString("base64url");
const lines = [
  "DATABASE_URL=postgresql://postgres@127.0.0.1:55433/postgres",
  "AUTH_USERNAME=test-owner",
  `AUTH_PASSWORD_HASH=${passwordHash}`,
  `NEXTAUTH_SECRET=${secret}`,
  "NEXTAUTH_URL=http://127.0.0.1:3100",
  "E2E_USERNAME=test-owner",
  `E2E_PASSWORD=${password}`,
  "",
];
await writeFile(targetPath, lines.join("\n"), { mode: 0o600 });
console.log("Prepared ignored local-only E2E environment without printing credentials.");
