import { describe, expect, it } from "vitest";
import {
  MISSION_LINGO_CATEGORIES,
  MISSION_VOICES,
  SYSTEM_PROMPT,
  buildModelUserData,
} from "@/server/prompt";

describe("server-assigned comedy variation", () => {
  it("rotates artifact categories as a session accumulates acronyms", () => {
    const first = buildModelUserData({
      cause: "clean water",
      absurdityLevel: 3,
      previousAcronyms: [],
    });
    const next = buildModelUserData({
      cause: "clean water",
      absurdityLevel: 3,
      previousAcronyms: ["SNORT"],
    });
    expect(next.artifactFocus).not.toBe(first.artifactFocus);
    expect(next.missionLingoPalettes).not.toEqual(first.missionLingoPalettes);
    expect(next.comicWordCandidates).not.toEqual(first.comicWordCandidates);
  });

  it("uses request-specific comic candidates without static favorite examples", () => {
    const data = buildModelUserData({
      cause: "clean water",
      absurdityLevel: 3,
      previousAcronyms: [],
    });
    expect(data.comicWordCandidates).toHaveLength(16);
    expect(new Set(data.comicWordCandidates)).toHaveLength(16);
    expect(SYSTEM_PROMPT).not.toMatch(/\b(?:BLOAT|FUDGE|HONK|SNORT)\b/u);
  });

  it("maintains a broad, unique corporate and marketing lingo bank", () => {
    const terms = Object.values(MISSION_LINGO_CATEGORIES).flat();
    expect(terms).toHaveLength(96);
    expect(new Set(terms)).toHaveLength(96);
    expect(terms).toEqual(
      expect.arrayContaining([
        "authenticity at scale",
        "centering lived experience",
        "brand purpose",
        "message-market fit",
        "thought-leadership platform",
        "cross-functional alignment",
        "community-led growth",
      ]),
    );
  });

  it("assigns four distinct, category-balanced mission palettes and voices", () => {
    const data = buildModelUserData({
      cause: "public libraries",
      absurdityLevel: 3,
      previousAcronyms: [],
    });
    const authenticityTerms = new Set<string>(
      MISSION_LINGO_CATEGORIES.authenticityAndCentering,
    );

    expect(data.missionLingoPalettes).toHaveLength(4);
    for (const palette of data.missionLingoPalettes) {
      expect(palette).toHaveLength(12);
      expect(new Set(palette)).toHaveLength(12);
      expect(palette.filter((term) => authenticityTerms.has(term))).toHaveLength(2);
    }
    expect(new Set(data.missionLingoPalettes.flat())).toHaveLength(48);
    expect(data.missionVoices).toHaveLength(4);
    expect(new Set(data.missionVoices)).toHaveLength(4);
    expect(MISSION_VOICES.length).toBeGreaterThanOrEqual(16);
  });

  it("distributes both comic words and bureaucratic initialisms across causes", () => {
    const modes = new Set(
      [
        "clean water",
        "human trafficking",
        "lonely seniors",
        "shoes for children",
        "arts education",
        "affordable housing",
      ].map(
        (cause) =>
          buildModelUserData({ cause, absurdityLevel: 3, previousAcronyms: [] })
            .acronymMode,
      ),
    );
    expect(modes).toEqual(new Set(["comic_word", "bureaucratic_initialism"]));
  });
});
