import { describe, expect, it } from "vitest";
import {
  COMIC_WORD_ACRONYMS,
  COMIC_WORD_SAMPLE_SIZE,
  comicWordCandidatesForSeed,
} from "@/lib/acronym-copy";

describe("comic acronym variety", () => {
  it("maintains a large, unique bank of compact comic words", () => {
    expect(COMIC_WORD_ACRONYMS.length).toBeGreaterThanOrEqual(120);
    expect(new Set(COMIC_WORD_ACRONYMS)).toHaveLength(COMIC_WORD_ACRONYMS.length);
    for (const acronym of COMIC_WORD_ACRONYMS) {
      expect(acronym).toMatch(/^[A-Z]{3,7}$/u);
    }
    expect(COMIC_WORD_ACRONYMS).not.toEqual(
      expect.arrayContaining(["CARE", "FLOW", "HOPE", "SAFE", "WELL"]),
    );
  });

  it("supplies a fresh, deterministic subset rather than the whole bank", () => {
    const first = comicWordCandidatesForSeed(42);
    const repeated = comicWordCandidatesForSeed(42);
    const next = comicWordCandidatesForSeed(43);
    const bank = new Set<string>(COMIC_WORD_ACRONYMS);

    expect(first).toHaveLength(COMIC_WORD_SAMPLE_SIZE);
    expect(new Set(first)).toHaveLength(COMIC_WORD_SAMPLE_SIZE);
    expect(repeated).toEqual(first);
    expect(next).not.toEqual(first);
    expect(first.every((word) => bank.has(word))).toBe(true);
  });
});
