import { describe, expect, it } from "vitest";
import { slugify } from "./slugs.js";

describe("slugify", () => {
  it("slugifies chapter titles", () => {
    expect(slugify("2. Connection and scope")).toBe("2-connection-and-scope");
    expect(slugify("10. Decision tree — which ebook next?")).toBe(
      "10-decision-tree-which-ebook-next",
    );
    expect(slugify("Master decision matrix")).toBe("master-decision-matrix");
  });
});
