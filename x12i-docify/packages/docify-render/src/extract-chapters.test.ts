import { describe, expect, it } from "vitest";
import { extractChapters, spliceChapters } from "./extract-chapters.js";

const sample = `# Title

Intro line.

## 2. Connection and scope

Body A.

## 9. Concrete writes

Body B.
`;

describe("extractChapters", () => {
  it("extracts h2 chapters with slugs", () => {
    const ch = extractChapters(sample);
    expect(ch.map((c) => c.slug)).toEqual([
      "preamble",
      "2-connection-and-scope",
      "9-concrete-writes",
    ]);
  });

  it("splices by slug", () => {
    const { found, missing } = spliceChapters(sample, [
      "9-concrete-writes",
      "nope",
    ]);
    expect(found).toHaveLength(1);
    expect(missing).toEqual(["nope"]);
  });
});
