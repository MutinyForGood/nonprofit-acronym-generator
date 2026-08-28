import { describe, expect, it } from "vitest";
import {
  INSTITUTIONAL_NAME_CATEGORIES,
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
    expect(terms).toHaveLength(250);
    expect(new Set(terms)).toHaveLength(250);
    expect(terms).toEqual(
      expect.arrayContaining([
        "authenticity at scale",
        "centering lived experience",
        "brand purpose",
        "brand salience",
        "brand distinctiveness",
        "message-market fit",
        "thought-leadership platform",
        "cross-functional alignment",
        "community-led growth",
        "measurement maturity",
        "psychological-safety practice",
        "radical authenticity",
        "participatory sensemaking",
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
      expect(palette).toHaveLength(16);
      expect(new Set(palette)).toHaveLength(16);
      expect(palette.filter((term) => authenticityTerms.has(term))).toHaveLength(2);
    }
    expect(new Set(data.missionLingoPalettes.flat())).toHaveLength(64);
    expect(data.missionVoices).toHaveLength(4);
    expect(new Set(data.missionVoices)).toHaveLength(4);
    expect(MISSION_VOICES.length).toBeGreaterThanOrEqual(48);
  });

  it("shuffles balanced mission palettes so no category is always first", () => {
    const firstTerms = new Set(
      Array.from({ length: 64 }, (_, seed) =>
        buildModelUserData({
          cause: "clean water",
          absurdityLevel: 3,
          previousAcronyms: [],
          variationSeed: seed + 1,
        }).missionLingoPalettes[0]?.[0],
      ),
    );
    expect(firstTerms.size).toBeGreaterThan(20);
  });

  it("assigns broad, distinct institutional-name palettes", () => {
    const terms = Object.values(INSTITUTIONAL_NAME_CATEGORIES).flat();
    const data = buildModelUserData({
      cause: "public libraries",
      absurdityLevel: 3,
      previousAcronyms: [],
    });

    expect(terms).toHaveLength(120);
    expect(new Set(terms)).toHaveLength(120);
    expect(data.institutionalNamePalettes).toHaveLength(4);
    for (const palette of data.institutionalNamePalettes) {
      expect(palette).toHaveLength(12);
      expect(new Set(palette)).toHaveLength(12);
    }
    expect(new Set(data.institutionalNamePalettes.flat())).toHaveLength(48);
  });

  it("uses explicit entropy when supplied while remaining reproducible for tests", () => {
    const options = {
      cause: "clean water",
      absurdityLevel: 3,
      previousAcronyms: [] as string[],
    };
    const first = buildModelUserData({ ...options, variationSeed: 12_345 });
    const repeated = buildModelUserData({ ...options, variationSeed: 12_345 });
    const next = buildModelUserData({ ...options, variationSeed: 54_321 });

    expect(repeated).toEqual(first);
    expect(next.comicWordCandidates).not.toEqual(first.comicWordCandidates);
    expect(next.missionLingoPalettes).not.toEqual(first.missionLingoPalettes);
    expect(next.institutionalNamePalettes).not.toEqual(first.institutionalNamePalettes);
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
