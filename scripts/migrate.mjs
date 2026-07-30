import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import postgres from "postgres";
import { canonicalMigrationContent } from "./lib/migration-content.mjs";

const databaseUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("Migration blocked: set DIRECT_URL or DATABASE_URL through an approved secret channel.");
  process.exit(1);
}

const parsedDatabaseUrl = new URL(databaseUrl);
const isLocal = parsedDatabaseUrl.hostname === "localhost"
  || parsedDatabaseUrl.hostname === "127.0.0.1"
  || parsedDatabaseUrl.hostname === "::1"
  || parsedDatabaseUrl.hostname === "db";

const sql = postgres(databaseUrl, {
  max: 1,
  prepare: false,
  ssl: isLocal ? false : "require",
  connect_timeout: 15,
  idle_timeout: 5,
  onnotice: () => undefined,
});

const migrationsDirectory = path.resolve("database/migrations");

try {
  await sql`
    CREATE TABLE IF NOT EXISTS subtrack_migrations (
      filename text PRIMARY KEY,
      checksum char(64) NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  const files = (await readdir(migrationsDirectory))
    .filter((file) => /^\d+.*\.sql$/.test(file))
    .sort();

  for (const filename of files) {
    const source = await readFile(path.join(migrationsDirectory, filename), "utf8");
    // Git stores migrations with LF. Canonicalize checkout line endings so Windows
    // worktrees compare to the same immutable checksum recorded by other hosts.
    const migration = canonicalMigrationContent(source);
    const checksum = createHash("sha256").update(migration).digest("hex");
    const [applied] = await sql`
      SELECT checksum FROM subtrack_migrations WHERE filename = ${filename}
    `;

    if (applied) {
      if (applied.checksum !== checksum) {
        throw new Error(`Applied migration checksum changed: ${filename}`);
      }
      console.log(`skip ${filename}`);
      continue;
    }

    await sql.unsafe(migration);
    await sql`
      INSERT INTO subtrack_migrations (filename, checksum)
      VALUES (${filename}, ${checksum})
    `;
    console.log(`apply ${filename}`);
  }
} catch (error) {
  const message = error instanceof Error ? error.message : "unknown migration error";
  console.error(`Migration failed: ${message}`);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
