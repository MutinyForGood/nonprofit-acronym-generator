import { GenerateRequestSchema, type GenerateRequest } from "@/lib/schemas";

export const CAUSE_MIN_LENGTH = 2;
export const CAUSE_MAX_LENGTH = 120;

export function normalizeCause(value: string): string {
  return value.normalize("NFC").trim().replace(/\s+/gu, " ");
}

export function validateCause(value: string):
  | { success: true; cause: string }
  | { success: false; message: string } {
  const cause = normalizeCause(value);

  if (cause.length < CAUSE_MIN_LENGTH) {
    return {
      success: false,
      message: "Please identify at least one urgent unmet need.",
    };
  }

  if (cause.length > CAUSE_MAX_LENGTH) {
    return {
      success: false,
      message: "Please keep the urgent unmet need to 120 characters.",
    };
  }

  return { success: true, cause };
}

export function normalizeAcronym(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/gu, "")
    .replace(/[^A-Za-z]/gu, "")
    .toUpperCase();
}

export function clampAbsurdityLevel(value: number): number {
  return Math.min(3, Math.max(0, Math.trunc(value)));
}

export function parseGenerateRequest(body: unknown):
  | { success: true; data: GenerateRequest }
  | { success: false; message: string } {
  const parsed = GenerateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return { success: false, message: "The strategic intake form was incomplete." };
  }

  const causeResult = validateCause(parsed.data.cause);
  if (!causeResult.success) {
    return causeResult;
  }

  const previousAcronyms = Array.from(
    new Set(parsed.data.previousAcronyms.map(normalizeAcronym).filter(Boolean)),
  ).slice(0, 12);

  return {
    success: true,
    data: {
      cause: causeResult.cause,
      absurdityLevel: clampAbsurdityLevel(parsed.data.absurdityLevel),
      previousAcronyms,
    },
  };
}
