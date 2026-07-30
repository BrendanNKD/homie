import "server-only";

import {
  loadVaultFromPath,
  resolvePolicyVaultPath,
  VaultValidationError,
} from "@/lib/vault/loader";
import type { PolicyVaultSnapshot } from "@/lib/vault/types";

type VaultCache = {
  root: string;
  expiresAt: number;
  snapshot: PolicyVaultSnapshot;
};

let cache: VaultCache | undefined;
let pendingLoad: Promise<PolicyVaultSnapshot> | undefined;

export async function loadPolicyVault(options?: {
  fresh?: boolean;
}): Promise<PolicyVaultSnapshot> {
  const root = resolvePolicyVaultPath();
  const now = Date.now();
  const cacheMs = readBoundedInteger(
    process.env.POLICY_VAULT_CACHE_MS,
    30_000,
    0,
    300_000,
  );

  if (
    !options?.fresh &&
    cache &&
    cache.root === root &&
    cache.expiresAt > now
  ) {
    return cache.snapshot;
  }

  if (!options?.fresh && pendingLoad) {
    return pendingLoad;
  }

  pendingLoad = loadVaultFromPath(root).catch((error: unknown) => {
    if (error instanceof VaultValidationError) {
      throw error;
    }
    throw new VaultValidationError("The policy vault could not be loaded.");
  });
  try {
    const snapshot = await pendingLoad;
    cache = {
      root,
      snapshot,
      expiresAt: Date.now() + cacheMs,
    };
    return snapshot;
  } finally {
    pendingLoad = undefined;
  }
}

function readBoundedInteger(
  value: string | undefined,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  if (!value) {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed >= minimum && parsed <= maximum
    ? parsed
    : fallback;
}

export type {
  EvidenceChunk,
  PolicyNote,
  PolicyVaultSnapshot,
} from "@/lib/vault/types";
