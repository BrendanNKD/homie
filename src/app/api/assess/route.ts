import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";

import {
  assessmentRequestSchema,
  MAX_ASSESSMENT_BODY_BYTES,
} from "@/lib/contracts/assessment";
import { assessHousingSituation } from "@/lib/pipeline";
import { tryAcquireAssessmentPermit } from "@/lib/pipeline/capacity";
import { VaultValidationError } from "@/lib/vault/loader";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ErrorCode =
  | "ASSESSMENT_BUSY"
  | "INTERNAL_ERROR"
  | "INVALID_REQUEST"
  | "POLICY_VAULT_UNAVAILABLE"
  | "REQUEST_TOO_LARGE"
  | "UNSUPPORTED_MEDIA_TYPE";

export async function POST(request: Request): Promise<NextResponse> {
  const requestId = randomUUID();
  const contentType = request.headers
    .get("content-type")
    ?.split(";", 1)[0]
    ?.trim()
    .toLowerCase();

  if (contentType !== "application/json") {
    return errorResponse(
      "UNSUPPORTED_MEDIA_TYPE",
      "Send the assessment as application/json.",
      requestId,
      415,
    );
  }

  const declaredLength = Number.parseInt(
    request.headers.get("content-length") ?? "",
    10,
  );
  if (
    Number.isFinite(declaredLength) &&
    declaredLength > MAX_ASSESSMENT_BODY_BYTES
  ) {
    return errorResponse(
      "REQUEST_TOO_LARGE",
      "The assessment details are too large.",
      requestId,
      413,
    );
  }

  let requestValue: unknown;
  try {
    const body = await readLimitedRequestBody(
      request,
      MAX_ASSESSMENT_BODY_BYTES,
    );
    requestValue = JSON.parse(body);
  } catch (error: unknown) {
    if (error instanceof RequestBodyTooLargeError) {
      return errorResponse(
        "REQUEST_TOO_LARGE",
        "The assessment details are too large.",
        requestId,
        413,
      );
    }
    return errorResponse(
      "INVALID_REQUEST",
      "Check the highlighted details and try again.",
      requestId,
      400,
    );
  }

  const parsedRequest = assessmentRequestSchema.safeParse(requestValue);
  if (!parsedRequest.success) {
    return errorResponse(
      "INVALID_REQUEST",
      "Check the highlighted details and try again.",
      requestId,
      400,
    );
  }

  const releasePermit = tryAcquireAssessmentPermit();
  if (!releasePermit) {
    return errorResponse(
      "ASSESSMENT_BUSY",
      "Another local assessment is in progress. Try again shortly.",
      requestId,
      429,
      { "Retry-After": "5" },
    );
  }

  try {
    const assessment = await assessHousingSituation(
      parsedRequest.data,
      requestId,
      request.signal,
    );
    return NextResponse.json(assessment, {
      status: 200,
      headers: responseHeaders(),
    });
  } catch (error: unknown) {
    if (error instanceof VaultValidationError) {
      return errorResponse(
        "POLICY_VAULT_UNAVAILABLE",
        "The policy vault is unavailable or invalid. Check it and try again.",
        requestId,
        503,
      );
    }

    return errorResponse(
      "INTERNAL_ERROR",
      "The assessment could not be completed. Try again.",
      requestId,
      500,
    );
  } finally {
    releasePermit();
  }
}

function errorResponse(
  code: ErrorCode,
  message: string,
  requestId: string,
  status: number,
  additionalHeaders?: Record<string, string>,
): NextResponse {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        requestId,
      },
    },
    {
      status,
      headers: responseHeaders(additionalHeaders),
    },
  );
}

async function readLimitedRequestBody(
  request: Request,
  maximumBytes: number,
): Promise<string> {
  if (!request.body) {
    return "";
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let byteLength = 0;

  try {
    while (true) {
      const result = await reader.read();
      if (result.done) {
        break;
      }
      byteLength += result.value.byteLength;
      if (byteLength > maximumBytes) {
        await reader.cancel();
        throw new RequestBodyTooLargeError();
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

function responseHeaders(
  additionalHeaders?: Record<string, string>,
): Record<string, string> {
  return {
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    ...additionalHeaders,
  };
}

class RequestBodyTooLargeError extends Error {}
