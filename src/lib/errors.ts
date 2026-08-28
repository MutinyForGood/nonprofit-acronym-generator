import type { ApiErrorCode, ApiErrorResponse } from "@/lib/schemas";

const ERROR_DETAILS: Record<
  ApiErrorCode,
  { message: string; retryable: boolean; status: number }
> = {
  INVALID_INPUT: {
    message: "Please identify at least one urgent unmet need.",
    retryable: false,
    status: 400,
  },
  RATE_LIMITED: {
    message: "The committee has reached capacity. Please reconvene shortly.",
    retryable: true,
    status: 429,
  },
  TIMEOUT: {
    message: "The steering committee is taking longer than expected.",
    retryable: true,
    status: 504,
  },
  REFUSAL: {
    message: "The initiative could not clear stakeholder review.",
    retryable: true,
    status: 422,
  },
  MALFORMED_RESPONSE: {
    message: "The acronym did not survive stakeholder review.",
    retryable: true,
    status: 502,
  },
  UNAVAILABLE: {
    message: "We were unable to establish measurable outcomes. This has never stopped us before.",
    retryable: true,
    status: 503,
  },
};

export class GenerationError extends Error {
  readonly code: ApiErrorCode;

  constructor(code: ApiErrorCode, internalMessage?: string) {
    super(internalMessage ?? ERROR_DETAILS[code].message);
    this.name = "GenerationError";
    this.code = code;
  }
}

export function publicError(code: ApiErrorCode): {
  status: number;
  body: ApiErrorResponse;
} {
  const detail = ERROR_DETAILS[code];
  return {
    status: detail.status,
    body: {
      error: {
        code,
        message: detail.message,
        retryable: detail.retryable,
      },
    },
  };
}

export function mapUnknownError(error: unknown): ApiErrorCode {
  if (error instanceof GenerationError) return error.code;
  if (error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError")) {
    return "TIMEOUT";
  }
  return "UNAVAILABLE";
}

export function clientErrorMessage(error: unknown): string {
  if (error instanceof DOMException && error.name === "AbortError") {
    return "The steering committee adjourned before reaching consensus.";
  }
  return ERROR_DETAILS.UNAVAILABLE.message;
}
