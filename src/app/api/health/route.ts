import { NextResponse } from "next/server";

import { OllamaClient } from "@/lib/ollama";
import { loadPolicyVault } from "@/lib/vault";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const ollama = new OllamaClient();
  const [vaultResult, ollamaAvailability] = await Promise.all([
    loadPolicyVault()
      .then((vault) => ({ ok: true as const, vault }))
      .catch(() => ({ ok: false as const })),
    ollama.getAvailability(),
  ]);

  const vaultReady = vaultResult.ok;
  const modelsReady =
    ollamaAvailability.chatModelAvailable &&
    ollamaAvailability.embeddingModelAvailable;
  const status = !vaultReady
    ? "not_ready"
    : modelsReady
      ? "ready"
      : "degraded";

  return NextResponse.json(
    {
      status,
      web: {
        status: "ready",
      },
      vault: {
        status: vaultReady ? "ready" : "not_ready",
        policyNoteCount: vaultReady ? vaultResult.vault.notes.length : 0,
        latestVerificationDate: vaultReady
          ? vaultResult.vault.latestVerificationDate
          : null,
      },
      ollama: {
        status: ollamaAvailability.reachable ? "available" : "unavailable",
        chatModel: {
          name: ollama.config.chatModel,
          available: ollamaAvailability.chatModelAvailable,
        },
        embeddingModel: {
          name: ollama.config.embeddingModel,
          available: ollamaAvailability.embeddingModelAvailable,
        },
      },
    },
    {
      status: vaultReady ? 200 : 503,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
