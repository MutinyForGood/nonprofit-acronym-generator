import { describe, expect, it } from "vitest";
import {
  clampAbsurdityLevel,
  normalizeAcronym,
  normalizeCause,
  parseGenerateRequest,
  validateCause,
} from "@/lib/input";

describe("cause input", () => {
  it("normalizes excess whitespace while preserving wording", () => {
    expect(normalizeCause("  Clean   Water\n for  Todos  ")).toBe("Clean Water for Todos");
  });

  it("accepts accented Unicode and the maximum length", () => {
    expect(validateCause("santé maternelle").success).toBe(true);
    expect(validateCause("x".repeat(120)).success).toBe(true);
  });

  it("rejects empty, one-character, and overlong causes", () => {
    expect(validateCause(" ").success).toBe(false);
    expect(validateCause("x").success).toBe(false);
    expect(validateCause("x".repeat(121)).success).toBe(false);
  });

  it("normalizes acronyms and clamps absurdity", () => {
    expect(normalizeAcronym("W.E-L L!")).toBe("WELL");
    expect(clampAbsurdityLevel(-4)).toBe(0);
    expect(clampAbsurdityLevel(2.9)).toBe(2);
    expect(clampAbsurdityLevel(99)).toBe(3);
  });

  it("normalizes a typed generation request and bounds acronym history", () => {
    const parsed = parseGenerateRequest({
      cause: "  clean   water ",
      absurdityLevel: 7,
      previousAcronyms: ["W.E.L.L.", "well", "flow"],
    });
    expect(parsed).toEqual({
      success: true,
      data: {
        cause: "clean water",
        absurdityLevel: 3,
        previousAcronyms: ["WELL", "FLOW"],
      },
    });
  });

  it("rejects malformed bodies and more than twelve histories", () => {
    expect(parseGenerateRequest({ cause: 42 })).toMatchObject({ success: false });
    expect(
      parseGenerateRequest({
        cause: "clean water",
        absurdityLevel: 0,
        previousAcronyms: Array.from({ length: 13 }, (_, index) => `A${index}`),
      }),
    ).toMatchObject({ success: false });
  });
});
