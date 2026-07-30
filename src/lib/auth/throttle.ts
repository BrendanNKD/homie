import "server-only";

import { createHmac } from "node:crypto";
import { getDatabase } from "../db/client";

const MAX_FAILURES = 5;

export function createThrottleIdentifier(username: string, clientAddress: string, secret: string) {
  return createHmac("sha256", secret)
    .update(`${username.trim().toLowerCase().slice(0, 80)}\0${clientAddress.slice(0, 128)}`)
    .digest("hex");
}

export function clientAddressFromRequest(request: unknown) {
  const headers = (request as { headers?: Record<string, string | string[] | undefined> })?.headers;
  const forwarded = headers?.["x-forwarded-for"];
  const value = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return value?.split(",")[0]?.trim().slice(0, 128) || "unknown";
}

export async function isLoginAllowed(identifierHash: string) {
  const sql = getDatabase();
  const rows = await sql<{ allowed: boolean }[]>`
    SELECT COALESCE(blocked_until <= now(), true) AS allowed
    FROM auth_login_throttles
    WHERE identifier_hash = ${identifierHash}
  `;
  return rows[0]?.allowed ?? true;
}

export async function recordLoginFailure(identifierHash: string) {
  const sql = getDatabase();
  await sql`DELETE FROM auth_login_throttles WHERE updated_at < now() - interval '24 hours'`;
  await sql`
    INSERT INTO auth_login_throttles (identifier_hash, failure_count, window_started_at, blocked_until, updated_at)
    VALUES (${identifierHash}, 1, now(), NULL, now())
    ON CONFLICT (identifier_hash) DO UPDATE SET
      failure_count = CASE
        WHEN auth_login_throttles.window_started_at < now() - interval '15 minutes' THEN 1
        ELSE LEAST(auth_login_throttles.failure_count + 1, 100)
      END,
      window_started_at = CASE
        WHEN auth_login_throttles.window_started_at < now() - interval '15 minutes' THEN now()
        ELSE auth_login_throttles.window_started_at
      END,
      blocked_until = CASE
        WHEN (
          CASE
            WHEN auth_login_throttles.window_started_at < now() - interval '15 minutes' THEN 1
            ELSE auth_login_throttles.failure_count + 1
          END
        ) >= ${MAX_FAILURES} THEN now() + interval '15 minutes'
        ELSE NULL
      END,
      updated_at = now()
  `;
}

export async function clearLoginFailures(identifierHash: string) {
  const sql = getDatabase();
  await sql`DELETE FROM auth_login_throttles WHERE identifier_hash = ${identifierHash}`;
}
