import "server-only";

import postgres, { type Sql } from "postgres";

let client: Sql | undefined;

export function getDatabase(): Sql {
  const databaseUrl = process.env.DATABASE_URL ?? process.env.DIRECT_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL_NOT_CONFIGURED");
  }

  const hostname = new URL(databaseUrl).hostname;
  const isLocal = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1" || hostname === "db";

  client ??= postgres(databaseUrl, {
    max: 1,
    prepare: false,
    ssl: isLocal ? false : "require",
    connect_timeout: 10,
    idle_timeout: 20,
    max_lifetime: 60 * 5,
    onnotice: () => undefined,
  });

  return client;
}
