import { describe, expect, it } from "vitest";
import { buildModelUserData } from "@/server/prompt";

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
