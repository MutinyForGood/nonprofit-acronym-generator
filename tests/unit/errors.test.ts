import { describe, expect, it } from "vitest";
import { GenerationError, mapUnknownError, publicError } from "@/lib/errors";

describe("typed error mapping", () => {
  it("maps internal generation errors to safe public copy", () => {
    const mapped = publicError(mapUnknownError(new GenerationError("MALFORMED_RESPONSE", "secret trace")));
    expect(mapped.status).toBe(502);
    expect(mapped.body.error.message).toBe("The acronym did not survive stakeholder review.");
    expect(JSON.stringify(mapped)).not.toContain("secret trace");
  });

  it("maps abort errors to timeout", () => {
    expect(mapUnknownError(new DOMException("aborted", "AbortError"))).toBe("TIMEOUT");
  });
});
