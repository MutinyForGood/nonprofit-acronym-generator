import { describe, expect, it } from "vitest";
import {
  selectCandidate,
  validateAndScoreCandidate,
} from "@/lib/candidate";
import { BLOAT, DRIP, GGC, SNORT } from "../fixtures";

describe("candidate integrity and ranking", () => {
  it("accepts exact mappings with connector words", () => {
    expect(validateAndScoreCandidate(SNORT, []).valid).toBe(true);
  });

  it("rejects bad letters, missing words, and out-of-order words", () => {
    const badLetters = {
      ...BLOAT,
      letterMap: [{ letter: "Z", word: "Bureau" }, ...BLOAT.letterMap.slice(1)],
    };
    const missing = { ...BLOAT, expandedName: "Bureau for Leveraged Outcomes & Aquatic Center" };
    const reordered = { ...BLOAT, expandedName: "Leveraged Bureau for Outcomes & Aquatic Transformation" };
    expect(validateAndScoreCandidate(badLetters, []).valid).toBe(false);
    expect(validateAndScoreCandidate(missing, []).valid).toBe(false);
    expect(validateAndScoreCandidate(reordered, []).valid).toBe(false);
  });

  it("rejects a previous acronym after punctuation normalization", () => {
    const result = validateAndScoreCandidate(BLOAT, ["B.L.O.A.T."]);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.failure.reasons).toContain("acronym repeats a previous result");
  });

  it("ranks valid candidates deterministically without preferred-word bias", () => {
    const candidates = [GGC, DRIP, BLOAT, SNORT];
    const selected = selectCandidate(candidates, []);
    expect(selected.candidate?.acronym).toBe("DRIP");
    expect(selectCandidate(candidates, []).candidate?.acronym).toBe(selected.candidate?.acronym);
  });

  it("scores all structurally equivalent comic words equally", () => {
    const fudge = {
      ...BLOAT,
      acronym: "FUDGE",
      expandedName: "Federation for Universal Development, Governance & Equity",
      letterMap: [
        { letter: "F", word: "Federation" },
        { letter: "U", word: "Universal" },
        { letter: "D", word: "Development" },
        { letter: "G", word: "Governance" },
        { letter: "E", word: "Equity" },
      ],
    };
    const pants = {
      ...BLOAT,
      acronym: "PANTS",
      expandedName: "Platform for Aligned Networks, Transformation & Strategy",
      letterMap: [
        { letter: "P", word: "Platform" },
        { letter: "A", word: "Aligned" },
        { letter: "N", word: "Networks" },
        { letter: "T", word: "Transformation" },
        { letter: "S", word: "Strategy" },
      ],
    };
    const fudgeResult = validateAndScoreCandidate(fudge, []);
    const pantsResult = validateAndScoreCandidate(pants, []);

    expect(fudgeResult.valid).toBe(true);
    expect(pantsResult.valid).toBe(true);
    if (fudgeResult.valid && pantsResult.valid) {
      expect(fudgeResult.score).toBe(pantsResult.score);
    }
  });

  it("rejects earnest campaign words even when their acronym math works", () => {
    const earnest = {
      ...DRIP,
      acronym: "CARE",
      expandedName: "Community Access & Resilience Ecosystem",
      letterMap: [
        { letter: "C", word: "Community" },
        { letter: "A", word: "Access" },
        { letter: "R", word: "Resilience" },
        { letter: "E", word: "Ecosystem" },
      ],
    };
    const result = validateAndScoreCandidate(earnest, []);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.failure.reasons).toContain(
        "word acronym is too earnest for the full-absurdity tone",
      );
    }
  });

  it("rejects an institutional flourish that ends mid-thought", () => {
    const truncated = {
      ...BLOAT,
      flourish: {
        ...BLOAT.flourish,
        value: "The program director supervises six fellows whose contract is",
      },
    };
    const result = validateAndScoreCandidate(truncated, []);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.failure.reasons).toContain("flourish appears to end mid-thought");
    }
  });

  it("rejects a flourish long enough to be clipped by structured output", () => {
    const clipped = {
      ...BLOAT,
      flourish: {
        ...BLOAT.flourish,
        value:
          "The board approved a complete sentence that remains strategically aligned while adding unnecessary stakeholder language until the structured field reaches its clipping boundary.",
      },
    };
    const result = validateAndScoreCandidate(clipped, []);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.failure.reasons).toContain(
        "flourish exceeds the safe complete-thought length",
      );
    }
  });

  it("returns failures when every candidate is malformed", () => {
    const repeated = [BLOAT, SNORT, GGC, DRIP];
    const selected = selectCandidate(repeated, repeated.map((candidate) => candidate.acronym));
    expect(selected.candidate).toBeNull();
    expect(selected.failures).toHaveLength(4);
  });
});
