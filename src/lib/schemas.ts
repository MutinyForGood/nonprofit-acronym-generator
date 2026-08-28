import { z } from "zod";

export const FLOURISH_CATEGORIES = [
  "framework",
  "north_star",
  "funding_model",
  "staffing_model",
  "impact_to_date",
  "strategic_priority",
  "gala_status",
  "board_engagement",
  "donor_strategy",
  "operational_status",
  "strategic_initiative_2035",
  "theory_of_change",
  "form_1099_status",
  "fiscal_sponsor",
  "audit_finding",
  "restricted_fund",
  "strategic_pillar",
  "coalition_status",
  "capacity_model",
  "board_resolution",
] as const;

export const LetterMapItemSchema = z.object({
  letter: z.string().length(1),
  word: z.string().min(1).max(60),
});

export const FlourishSchema = z.object({
  category: z.enum(FLOURISH_CATEGORIES),
  label: z.string().min(2).max(60),
  value: z.string().min(3).max(180),
});

export const CandidateSchema = z.object({
  acronym: z.string().min(3).max(14),
  acronymKind: z.enum(["word", "initialism"]),
  expandedName: z.string().min(5).max(180),
  letterMap: z.array(LetterMapItemSchema).min(3).max(7),
  missionStatement: z.string().min(20).max(600),
  flourish: FlourishSchema,
});

export const GenerationResponseSchema = z.object({
  normalizedCause: z.string().min(2).max(120),
  candidates: z.array(CandidateSchema).length(4),
});

export const GenerateRequestSchema = z.object({
  cause: z.string(),
  absurdityLevel: z.number().int().default(0),
  previousAcronyms: z.array(z.string()).max(12).default([]),
});

export const PublicGenerationSchema = z.object({
  cause: z.string(),
  absurdityLevel: z.number().int().min(0).max(3),
  identity: CandidateSchema,
});

export const ApiErrorCodeSchema = z.enum([
  "INVALID_INPUT",
  "RATE_LIMITED",
  "TIMEOUT",
  "REFUSAL",
  "MALFORMED_RESPONSE",
  "UNAVAILABLE",
]);

export type Candidate = z.infer<typeof CandidateSchema>;
export type GenerationResponse = z.infer<typeof GenerationResponseSchema>;
export type GenerateRequestInput = z.input<typeof GenerateRequestSchema>;
export type GenerateRequest = {
  cause: string;
  absurdityLevel: number;
  previousAcronyms: string[];
};
export type PublicGeneration = z.infer<typeof PublicGenerationSchema>;
export type ApiErrorCode = z.infer<typeof ApiErrorCodeSchema>;

export type ApiErrorResponse = {
  error: {
    code: ApiErrorCode;
    message: string;
    retryable: boolean;
  };
};
