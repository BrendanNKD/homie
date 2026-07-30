import { randomBytes } from "node:crypto";
import { chmod, readFile, writeFile } from "node:fs/promises";
import bcrypt from "bcryptjs";

const path = process.argv[2] ?? ".env.local";
const text = await readFile(path, "utf8");
const lines = text.split(/\r?\n/).filter(Boolean);
const values = new Map(lines.map((line) => {
  const index = line.indexOf("=");
  if (index <= 0) return [line.trim(), ""];
  const key = line.slice(0, index).trim();
  const rawValue = line.slice(index + 1);
  const value = key === "AUTH_USERNAME" || key === "AUTH_PASSWORD" ? rawValue.trim() : rawValue;
  return [key, value];
}));
const password = values.get("AUTH_PASSWORD");
if (!password) throw new Error("AUTH_PASSWORD_MISSING");
values.set("AUTH_PASSWORD_HASH", await bcrypt.hash(password, 12));
values.delete("AUTH_PASSWORD");
if (!values.get("NEXTAUTH_SECRET")) values.set("NEXTAUTH_SECRET", randomBytes(48).toString("base64url"));
await writeFile(path, `${[...values].map(([key, value]) => `${key}=${value}`).join("\n")}\n`, { mode: 0o600 });
await chmod(path, 0o600).catch(() => undefined);
console.log("Replaced plaintext auth password with a bcrypt hash and ensured a session secret without printing either value.");
