import { describe, expect, it } from "vitest";
import { docify } from "./index.js";

describe("docify", () => {
  it("lists use cases", () => {
    expect(docify.listUseCases().length).toBeGreaterThanOrEqual(5);
  });

  it("returns assembled use-case markdown", () => {
    const md = docify.getUseCaseMarkdown("orient-docify");
    expect(md).toContain("orient-docify");
    expect(md).toContain("central idea");
  });

  it("returns book markdown", () => {
    const md = docify.getBookMarkdown("00-platform-overview", "developers");
    expect(md).toContain("x12i-docify");
  });
});
