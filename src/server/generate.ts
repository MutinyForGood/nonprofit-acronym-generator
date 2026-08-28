import { randomInt } from "node:crypto";
import { conciseFailureReasons, selectCandidate } from "@/lib/candidate";
import { GenerationError } from "@/lib/errors";
import type { GenerateRequest, PublicGeneration } from "@/lib/schemas";
import type { GenerationProvider } from "@/server/openai-provider";

export async function generateIdentity(
  request: GenerateRequest,
  provider: GenerationProvider,
  signal?: AbortSignal,
): Promise<PublicGeneration> {
  const variationSeed = randomInt(0, 0x1_0000_0000);
  const firstResponse = await provider.generate({ ...request, variationSeed, signal });
  const firstSelection = selectCandidate(firstResponse.candidates, request.previousAcronyms);

  if (firstSelection.candidate) {
    return {
      cause: request.cause,
      absurdityLevel: request.absurdityLevel,
      identity: firstSelection.candidate,
    };
  }

  const repairReasons = conciseFailureReasons(firstSelection.failures);
  const repairResponse = await provider.generate({
    ...request,
    repairReasons,
    variationSeed,
    signal,
  });
  const repairSelection = selectCandidate(repairResponse.candidates, request.previousAcronyms);

  if (!repairSelection.candidate) {
    throw new GenerationError(
      "MALFORMED_RESPONSE",
      "All initial and repair candidates failed deterministic validation",
    );
  }

  return {
    cause: request.cause,
    absurdityLevel: request.absurdityLevel,
    identity: repairSelection.candidate,
  };
}
