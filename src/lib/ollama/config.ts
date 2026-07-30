import "server-only";

export type OllamaConfig = {
  baseUrl: string;
  chatModel: string;
  embeddingModel: string;
  requestTimeoutMs: number;
  healthTimeoutMs: number;
};

const DEFAULT_CONFIG: OllamaConfig = {
  baseUrl: "http://127.0.0.1:11434",
  chatModel: "qwen3:4b",
  embeddingModel: "qwen3-embedding:0.6b",
  requestTimeoutMs: 45_000,
  healthTimeoutMs: 2_500,
};

const MODEL_NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._/-]*(?::[a-zA-Z0-9._-]+)?$/;
const LOCAL_OLLAMA_HOSTS = new Set([
  "127.0.0.1",
  "::1",
  "[::1]",
  "localhost",
  "ollama",
  "host.docker.internal",
]);

export function readOllamaConfig(): OllamaConfig {
  return {
    baseUrl: readBaseUrl(process.env.OLLAMA_BASE_URL),
    chatModel: readModelName(
      process.env.OLLAMA_CHAT_MODEL,
      DEFAULT_CONFIG.chatModel,
    ),
    embeddingModel: readModelName(
      process.env.OLLAMA_EMBED_MODEL,
      DEFAULT_CONFIG.embeddingModel,
    ),
    requestTimeoutMs: readBoundedInteger(
      process.env.OLLAMA_REQUEST_TIMEOUT_MS,
      DEFAULT_CONFIG.requestTimeoutMs,
      1_000,
      120_000,
    ),
    healthTimeoutMs: readBoundedInteger(
      process.env.OLLAMA_HEALTH_TIMEOUT_MS,
      DEFAULT_CONFIG.healthTimeoutMs,
      500,
      10_000,
    ),
  };
}

function readBaseUrl(value: string | undefined): string {
  const candidate = value?.trim() || DEFAULT_CONFIG.baseUrl;

  try {
    const url = new URL(candidate);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      !LOCAL_OLLAMA_HOSTS.has(url.hostname.toLowerCase()) ||
      (url.pathname !== "/" && url.pathname !== "") ||
      url.search ||
      url.hash
    ) {
      return DEFAULT_CONFIG.baseUrl;
    }

    return url.origin;
  } catch {
    return DEFAULT_CONFIG.baseUrl;
  }
}

function readModelName(value: string | undefined, fallback: string): string {
  const candidate = value?.trim();
  return candidate &&
    candidate.length <= 100 &&
    MODEL_NAME_PATTERN.test(candidate)
    ? candidate
    : fallback;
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
