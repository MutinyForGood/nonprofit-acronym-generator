import { normalizeAcronym } from "@/lib/input";
import type { Candidate } from "@/lib/schemas";

const RECOGNIZABLE_ORGANIZATIONS = [
  "American Red Cross",
  "Amnesty International",
  "Doctors Without Borders",
  "Feeding America",
  "Habitat for Humanity",
  "Save the Children",
  "The Nature Conservancy",
  "United Way",
  "UNICEF",
  "World Wildlife Fund",
] as const;

const TOO_EARNEST_WORD_ACRONYMS = new Set([
  "BOND", "CARE", "CIVIC", "CLEAR", "FEED", "FLOW", "FREE", "FRESH",
  "GROW", "HEAL", "HOME", "HOPE", "LIFE", "MOMS", "MUSE", "NEAR",
  "PAWS", "PLATE", "RISE", "ROOT", "SAFE", "SOLE", "SPARK", "STEP",
  "TABLE", "WAVE", "WELL", "WILD",
]);

const COMIC_WORD_ACRONYMS = new Set([
  "BLOAT", "CHAOS", "CLAP", "FLAIL", "FUDGE", "GALA", "GASP", "GLOP",
  "GRIFT", "HONK", "MOIST", "PIVOT", "SLUSH", "SNORT", "SPORK", "SWELL",
  "VAGUE", "WHIFF", "YAP", "YIKES", "ZOOM",
]);

const INCOMPLETE_TERMINAL_WORDS = new Set([
  "a", "an", "and", "are", "at", "but", "by", "for", "from", "in", "is",
  "of", "on", "or", "that", "the", "to", "was", "were", "which", "whose", "with",
]);

export type CandidateFailure = {
  candidate: string;
  reasons: string[];
};

export type CandidateValidation =
  | { valid: true; candidate: Candidate; score: number }
  | { valid: false; failure: CandidateFailure };

function countWords(value: string): number {
  return value.trim().split(/\s+/u).filter(Boolean).length;
}

function normalizeWord(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/gu, "")
    .replace(/^[^A-Za-z]+|[^A-Za-z]+$/gu, "")
    .toLowerCase();
}

function expansionWords(value: string): string[] {
  return value
    .split(/\s+/u)
    .map(normalizeWord)
    .filter(Boolean);
}

export function validateAndScoreCandidate(
  candidate: Candidate,
  previousAcronyms: string[],
): CandidateValidation {
  const reasons: string[] = [];
  const acronym = normalizeAcronym(candidate.acronym);
  const mappedLetters = candidate.letterMap
    .map((item) => normalizeAcronym(item.letter))
    .join("");

  const maxLength = candidate.acronymKind === "initialism" ? 5 : 7;
  if (acronym.length < 3 || acronym.length > maxLength) {
    reasons.push(`acronym length ${acronym.length} is outside the allowed range`);
  }
  if (mappedLetters !== acronym) {
    reasons.push("letter-map letters do not equal the acronym");
  }
  if (candidate.letterMap.length !== acronym.length) {
    reasons.push("letter-map item count does not equal the acronym length");
  }
  if (candidate.acronymKind === "word" && TOO_EARNEST_WORD_ACRONYMS.has(acronym)) {
    reasons.push("word acronym is too earnest for the full-absurdity tone");
  }

  const words = expansionWords(candidate.expandedName);
  let searchFrom = 0;
  for (const item of candidate.letterMap) {
    const mappedWord = normalizeWord(item.word);
    const mappedLetter = normalizeAcronym(item.letter);
    if (!mappedWord || mappedWord[0]?.toUpperCase() !== mappedLetter) {
      reasons.push(`mapped word “${item.word}” does not begin with ${mappedLetter}`);
      continue;
    }
    const foundIndex = words.indexOf(mappedWord, searchFrom);
    if (foundIndex === -1) {
      reasons.push(`mapped word “${item.word}” is absent or out of order`);
    } else {
      searchFrom = foundIndex + 1;
    }
  }

  const normalizedPrevious = previousAcronyms.map(normalizeAcronym);
  if (normalizedPrevious.includes(acronym)) {
    reasons.push("acronym repeats a previous result");
  }

  const missionWords = countWords(candidate.missionStatement);
  if (missionWords < 30 || missionWords > 78) {
    reasons.push(`mission statement has ${missionWords} words`);
  }
  if (candidate.flourish.value.trim().split(/\s+/u).length > 24) {
    reasons.push("flourish is too long");
  }
  const flourishWords = candidate.flourish.value.trim().split(/\s+/u);
  const flourishEnding = normalizeWord(flourishWords.at(-1) ?? "");
  if (INCOMPLETE_TERMINAL_WORDS.has(flourishEnding)) {
    reasons.push("flourish appears to end mid-thought");
  }
  if (
    RECOGNIZABLE_ORGANIZATIONS.some(
      (name) => name.toLowerCase() === candidate.expandedName.trim().toLowerCase(),
    )
  ) {
    reasons.push("expanded name collides with a recognizable organization");
  }

  if (reasons.length > 0) {
    return {
      valid: false,
      failure: { candidate: candidate.acronym || "unnamed candidate", reasons },
    };
  }

  let score = 100;
  if (candidate.acronymKind === "initialism") score += 30;
  if (candidate.acronymKind === "word") score += COMIC_WORD_ACRONYMS.has(acronym) ? 46 : 12;
  if (acronym.length >= 4 && acronym.length <= 5) score += 10;
  if (missionWords >= 42 && missionWords <= 68) score += 16;
  const nameWords = countWords(candidate.expandedName);
  if (nameWords >= acronym.length && nameWords <= acronym.length + 4) score += 8;
  score -= Math.max(0, candidate.expandedName.length - 90) / 5;

  return { valid: true, candidate, score };
}

export function selectCandidate(
  candidates: Candidate[],
  previousAcronyms: string[],
): { candidate: Candidate | null; failures: CandidateFailure[] } {
  const valid: Array<{ candidate: Candidate; score: number; index: number }> = [];
  const failures: CandidateFailure[] = [];

  candidates.forEach((candidate, index) => {
    const result = validateAndScoreCandidate(candidate, previousAcronyms);
    if (result.valid) valid.push({ ...result, index });
    else failures.push(result.failure);
  });

  valid.sort((a, b) => b.score - a.score || a.index - b.index);
  return { candidate: valid[0]?.candidate ?? null, failures };
}

export function conciseFailureReasons(failures: CandidateFailure[]): string[] {
  return failures
    .flatMap((failure) => failure.reasons.map((reason) => `${failure.candidate}: ${reason}`))
    .slice(0, 12);
}
