import "server-only";

import { z } from "zod";

import {
  readOllamaConfig,
  type OllamaConfig,
} from "@/lib/ollama/config";

const MAX_OLLAMA_RESPONSE_BYTES = 2 * 1024 * 1024;
const MAX_EMBED_INPUTS = 128;
const MAX_EMBED_INPUT_CHARACTERS = 4_000;

const tagsResponseSchema = z
  .object({
    models: z
      .array(
        z
          .object({
            name: z.string().min(1).max(200),
            model: z.string().min(1).max(200).optional(),
          })
          .passthrough(),
      )
      .max(1_000),
  })
  .passthrough();

const chatResponseSchema = z
  .object({
    message: z
      .object({
        role: z.string().optional(),
        content: z.string().min(1).max(1_000_000),
      })
      .passthrough(),
    done: z.boolean().optional(),
  })
  .passthrough();

const embeddingsResponseSchema = z
  .object({
    embeddings: z
      .array(z.array(z.number().finite()).min(1).max(16_384))
      .min(1)
      .max(MAX_EMBED_INPUTS),
  })
  .passthrough();

export type OllamaAvailability = {
  reachable: boolean;
  chatModelAvailable: boolean;
  embeddingModelAvailable: boolean;
};

export class OllamaClient {
  readonly config: OllamaConfig;
  private readonly requestSignal?: AbortSignal;

  constructor(
    config: OllamaConfig = readOllamaConfig(),
    requestSignal?: AbortSignal,
  ) {
    this.config = config;
    this.requestSignal = requestSignal;
  }

  async getAvailability(): Promise<OllamaAvailability> {
    try {
      const models = await this.listModels(this.config.healthTimeoutMs);
      return {
        reachable: true,
        chatModelAvailable: hasModel(models, this.config.chatModel),
        embeddingModelAvailable: hasModel(models, this.config.embeddingModel),
      };
    } catch {
      return {
        reachable: false,
        chatModelAvailable: false,
        embeddingModelAvailable: false,
      };
    }
  }

  async listModels(timeoutMs = this.config.requestTimeoutMs): Promise<string[]> {
    const responseText = await this.requestText(
      "/api/tags",
      { method: "GET" },
      timeoutMs,
    );
    const parsed = tagsResponseSchema.safeParse(JSON.parse(responseText));

    if (!parsed.success) {
      throw new OllamaClientError("INVALID_RESPONSE");
    }

    return parsed.data.models.flatMap((model) => [
      model.name,
      ...(model.model ? [model.model] : []),
    ]);
  }

  async embed(inputs: string[]): Promise<number[][]> {
    if (inputs.length === 0 || inputs.length > MAX_EMBED_INPUTS) {
      throw new OllamaClientError("INVALID_EMBED_INPUT");
    }
    if (
      inputs.some(
        (input) =>
          input.length === 0 || input.length > MAX_EMBED_INPUT_CHARACTERS,
      )
    ) {
      throw new OllamaClientError("INVALID_EMBED_INPUT");
    }

    const responseText = await this.requestText(
      "/api/embed",
      {
        method: "POST",
        body: JSON.stringify({
          model: this.config.embeddingModel,
          input: inputs,
          truncate: true,
        }),
      },
      this.config.requestTimeoutMs,
    );
    const parsed = embeddingsResponseSchema.safeParse(JSON.parse(responseText));

    if (!parsed.success || parsed.data.embeddings.length !== inputs.length) {
      throw new OllamaClientError("INVALID_RESPONSE");
    }

    const dimensions = parsed.data.embeddings[0]?.length;
    if (
      !dimensions ||
      parsed.data.embeddings.some((embedding) => embedding.length !== dimensions)
    ) {
      throw new OllamaClientError("INVALID_RESPONSE");
    }

    return parsed.data.embeddings;
  }

  async generateStructured<T>(options: {
    schema: z.ZodType<T>;
    system: string;
    prompt: string;
    maxTokens: number;
  }): Promise<T> {
    const jsonSchema = z.toJSONSchema(options.schema, {
      target: "draft-07",
      reused: "inline",
    });
    const responseText = await this.requestText(
      "/api/chat",
      {
        method: "POST",
        body: JSON.stringify({
          model: this.config.chatModel,
          messages: [
            { role: "system", content: options.system },
            { role: "user", content: options.prompt },
          ],
          stream: false,
          think: false,
          format: jsonSchema,
          keep_alive: "5m",
          options: {
            temperature: 0,
            num_predict: Math.min(Math.max(options.maxTokens, 64), 2_048),
            seed: 7,
          },
        }),
      },
      this.config.requestTimeoutMs,
    );
    const envelope = chatResponseSchema.safeParse(JSON.parse(responseText));

    if (!envelope.success) {
      throw new OllamaClientError("INVALID_RESPONSE");
    }

    let modelValue: unknown;
    try {
      modelValue = JSON.parse(envelope.data.message.content);
    } catch {
      throw new OllamaClientError("INVALID_MODEL_OUTPUT");
    }

    const parsedOutput = options.schema.safeParse(modelValue);
    if (!parsedOutput.success) {
      throw new OllamaClientError("INVALID_MODEL_OUTPUT");
    }

    return parsedOutput.data;
  }

  private async requestText(
    endpoint: string,
    init: RequestInit,
    timeoutMs: number,
  ): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    timer.unref?.();
    const abortFromRequest = () => controller.abort();
    if (this.requestSignal?.aborted) {
      controller.abort();
    } else {
      this.requestSignal?.addEventListener("abort", abortFromRequest, {
        once: true,
      });
    }

    try {
      const response = await fetch(new URL(endpoint, this.config.baseUrl), {
        ...init,
        headers: {
          Accept: "application/json",
          ...(init.body ? { "Content-Type": "application/json" } : {}),
        },
        cache: "no-store",
        signal: controller.signal,
      });

      if (!response.ok) {
        await response.body?.cancel();
        throw new OllamaClientError("HTTP_ERROR");
      }

      return await readLimitedText(response);
    } catch (error: unknown) {
      if (error instanceof OllamaClientError) {
        throw error;
      }
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new OllamaClientError("TIMEOUT");
      }
      throw new OllamaClientError("UNAVAILABLE");
    } finally {
      clearTimeout(timer);
      this.requestSignal?.removeEventListener("abort", abortFromRequest);
    }
  }
}

export class OllamaClientError extends Error {
  constructor(
    readonly code:
      | "HTTP_ERROR"
      | "INVALID_EMBED_INPUT"
      | "INVALID_MODEL_OUTPUT"
      | "INVALID_RESPONSE"
      | "TIMEOUT"
      | "UNAVAILABLE",
  ) {
    super(code);
    this.name = "OllamaClientError";
  }
}

function hasModel(installedModels: string[], configuredModel: string): boolean {
  const configured = normaliseModelName(configuredModel);
  return installedModels.some(
    (installed) => normaliseModelName(installed) === configured,
  );
}

function normaliseModelName(model: string): string {
  const withoutDigest = model.trim().toLowerCase().split("@", 1)[0] ?? model;
  return withoutDigest.includes(":")
    ? withoutDigest
    : `${withoutDigest}:latest`;
}

async function readLimitedText(response: Response): Promise<string> {
  if (!response.body) {
    throw new OllamaClientError("INVALID_RESPONSE");
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let byteLength = 0;

  try {
    while (true) {
      const result = await reader.read();
      if (result.done) {
        break;
      }

      byteLength += result.value.byteLength;
      if (byteLength > MAX_OLLAMA_RESPONSE_BYTES) {
        await reader.cancel();
        throw new OllamaClientError("INVALID_RESPONSE");
      }
      chunks.push(result.value);
    }
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(byteLength);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder("utf-8", { fatal: true }).decode(body);
}
