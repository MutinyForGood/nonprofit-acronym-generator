import { describe, expect, it } from "vitest";
import {
  CAUSE_EXAMPLES,
  LANDING_QUESTIONS,
  landingCopyForRound,
} from "@/lib/landing-copy";

describe("landing copy variety", () => {
  it("maintains deep banks of questions and examples", () => {
    expect(LANDING_QUESTIONS.length).toBeGreaterThanOrEqual(30);
    expect(CAUSE_EXAMPLES.length).toBeGreaterThanOrEqual(40);
    expect(CAUSE_EXAMPLES.join(" ").toLowerCase()).not.toContain("dry girlies");
  });

  it("changes the headline and placeholder across rounds", () => {
    const first = landingCopyForRound(0);
    const second = landingCopyForRound(1);
    expect(second.question).not.toBe(first.question);
    expect(second.placeholder).not.toBe(first.placeholder);
  });
});
