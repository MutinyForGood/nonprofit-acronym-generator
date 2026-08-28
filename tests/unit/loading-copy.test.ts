import { describe, expect, it } from "vitest";
import { buildLoadingSequence, loadingCopy } from "@/lib/loading-copy";

describe("loading sequence", () => {
  it("maintains a deep loading-copy library", () => {
    const allLines = Object.values(loadingCopy).flat();
    expect(allLines.length).toBeGreaterThanOrEqual(130);
    expect(new Set(allLines).size).toBe(allLines.length);
  });

  it("constructs a staged sequence without repeated lines", () => {
    const sequence = buildLoadingSequence({ absurdityLevel: 3, random: () => 0.42 });
    expect(sequence.length).toBeGreaterThanOrEqual(10);
    expect(sequence.length).toBeLessThanOrEqual(12);
    expect(new Set(sequence).size).toBe(sequence.length);
    expect(sequence.at(-1)).toMatch(/movement|outcomes|letters|language|framework|North Star|alignment|fundable/i);
  });

  it("varies sequences across random selections", () => {
    const first = buildLoadingSequence({ absurdityLevel: 3, random: () => 0.17 });
    const second = buildLoadingSequence({ absurdityLevel: 3, random: () => 0.83 });
    expect(second).not.toEqual(first);
  });
});
