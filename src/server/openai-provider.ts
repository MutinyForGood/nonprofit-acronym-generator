import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { GenerationError } from "@/lib/errors";
import {
  GenerationResponseSchema,
  type GenerationResponse,
} from "@/lib/schemas";
import {
  SYSTEM_PROMPT,
  buildModelUserData,
  serializeModelUserData,
} from "@/server/prompt";

export type ProviderRequest = {
  cause: string;
  absurdityLevel: number;
  previousAcronyms: string[];
  repairReasons?: string[];
  variationSeed?: number;
  signal?: AbortSignal;
};

export type ReasoningEffort = "none" | "low" | "medium" | "high" | "xhigh" | "max";

const REASONING_EFFORTS: readonly ReasoningEffort[] = [
  "none",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
];

export function resolveReasoningEffort(value?: string): ReasoningEffort {
  if (!value) return "low";
  if (REASONING_EFFORTS.includes(value as ReasoningEffort)) {
    return value as ReasoningEffort;
  }
  throw new GenerationError(
    "UNAVAILABLE",
    `Unsupported OPENAI_REASONING_EFFORT: ${value}`,
  );
}

export interface GenerationProvider {
  generate(request: ProviderRequest): Promise<GenerationResponse>;
}

export function buildResponsesRequest(
  request: ProviderRequest,
  model: string,
  reasoningEffort: ReasoningEffort = "low",
) {
  const userData = buildModelUserData(request);
  return {
    model,
    instructions: SYSTEM_PROMPT,
    input: [
      {
        role: "user" as const,
        content: [
          {
            type: "input_text" as const,
            text: serializeModelUserData(userData),
          },
        ],
      },
    ],
    text: {
      format: zodTextFormat(GenerationResponseSchema, "nonprofit_identity_candidates"),
    },
    reasoning: { effort: reasoningEffort },
    max_output_tokens: 3_500,
    store: false,
  };
}

export class OpenAIGenerationProvider implements GenerationProvider {
  private readonly client: OpenAI;
  private readonly model: string;
  private readonly reasoningEffort: ReasoningEffort;

  constructor(
    options: {
      apiKey?: string;
      model?: string;
      reasoningEffort?: ReasoningEffort;
    } = {},
  ) {
    const apiKey = options.apiKey ?? process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new GenerationError("UNAVAILABLE", "OPENAI_API_KEY is not configured");
    }
    this.client = new OpenAI({ apiKey });
    this.model = options.model ?? process.env.OPENAI_MODEL ?? "gpt-5.6-terra";
    this.reasoningEffort = resolveReasoningEffort(
      options.reasoningEffort ?? process.env.OPENAI_REASONING_EFFORT,
    );
  }

  async generate(request: ProviderRequest): Promise<GenerationResponse> {
    try {
      const response = await this.client.responses.parse(
        buildResponsesRequest(request, this.model, this.reasoningEffort),
        { signal: request.signal },
      );

      if (response.output_parsed) return response.output_parsed;

      const refused = response.output.some(
        (item) =>
          item.type === "message" &&
          item.content.some((content) => content.type === "refusal"),
      );
      if (refused) throw new GenerationError("REFUSAL", "Model refused the generation request");

      throw new GenerationError(
        "MALFORMED_RESPONSE",
        `Structured output was unavailable (response status: ${response.status})`,
      );
    } catch (error) {
      if (error instanceof GenerationError) throw error;
      if (error instanceof Error && error.name === "AbortError") throw error;
      throw new GenerationError("UNAVAILABLE", "OpenAI generation request failed");
    }
  }
}
