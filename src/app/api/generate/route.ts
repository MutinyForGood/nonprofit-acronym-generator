import { NextResponse } from "next/server";
import { mapUnknownError, publicError } from "@/lib/errors";
import { parseGenerateRequest } from "@/lib/input";
import type { ApiErrorCode } from "@/lib/schemas";
import { generateIdentity } from "@/server/generate";
import {
  OpenAIGenerationProvider,
  type GenerationProvider,
} from "@/server/openai-provider";
import { generationRateLimiter, type RateLimiter } from "@/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 10_000;

type RouteDependencies = {
  provider: GenerationProvider;
  rateLimiter: RateLimiter;
  timeoutMs: number;
};

function errorResponse(code: ApiErrorCode, extraHeaders?: HeadersInit) {
  const detail = publicError(code);
  return NextResponse.json(detail.body, { status: detail.status, headers: extraHeaders });
}

function requesterKey(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "anonymous"
  );
}

export async function handleGenerateRequest(
  request: Request,
  dependencies: RouteDependencies,
): Promise<NextResponse> {
  const declaredLength = Number.parseInt(request.headers.get("content-length") ?? "0", 10);
  if (declaredLength > MAX_BODY_BYTES) return errorResponse("INVALID_INPUT");

  const rateLimit = dependencies.rateLimiter.consume(requesterKey(request));
  if (!rateLimit.allowed) {
    return errorResponse("RATE_LIMITED", {
      "Retry-After": String(rateLimit.retryAfterSeconds),
      "X-RateLimit-Remaining": "0",
    });
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return errorResponse("INVALID_INPUT");
  }
  if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
    return errorResponse("INVALID_INPUT");
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return errorResponse("INVALID_INPUT");
  }

  const parsed = parseGenerateRequest(body);
  if (!parsed.success) {
    const detail = publicError("INVALID_INPUT");
    detail.body.error.message = parsed.message;
    return NextResponse.json(detail.body, { status: detail.status });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), dependencies.timeoutMs);
  const abortFromClient = () => controller.abort();
  request.signal.addEventListener("abort", abortFromClient, { once: true });

  try {
    const result = await generateIdentity(parsed.data, dependencies.provider, controller.signal);
    return NextResponse.json({ data: result }, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "X-RateLimit-Remaining": String(rateLimit.remaining),
      },
    });
  } catch (error) {
    const code = controller.signal.aborted ? "TIMEOUT" : mapUnknownError(error);
    return errorResponse(code);
  } finally {
    clearTimeout(timeout);
    request.signal.removeEventListener("abort", abortFromClient);
  }
}

export async function POST(request: Request) {
  let provider: GenerationProvider;
  try {
    provider = new OpenAIGenerationProvider();
  } catch (error) {
    return errorResponse(mapUnknownError(error));
  }

  const configuredTimeout = Number.parseInt(
    process.env.OPENAI_REQUEST_TIMEOUT_MS ?? "45000",
    10,
  );
  return handleGenerateRequest(request, {
    provider,
    rateLimiter: generationRateLimiter,
    timeoutMs: Number.isFinite(configuredTimeout) ? configuredTimeout : 45_000,
  });
}
