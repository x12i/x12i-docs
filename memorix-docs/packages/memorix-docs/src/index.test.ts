import { describe, expect, it } from "vitest";
import { memorixEbooks } from "./index.js";

describe("memorixEbooks", () => {
  it("lists predicted use cases", () => {
    expect(memorixEbooks.listUseCases().length).toBeGreaterThanOrEqual(30);
  });

  it("returns assembled use-case markdown", () => {
    const md = memorixEbooks.getUseCaseMarkdown("client-first-read-write");
    expect(md).toContain("client-first-read-write");
    expect(md).toContain("Connection and scope");
  });

  it("returns book markdown", () => {
    const md = memorixEbooks.getBookMarkdown(
      "00-platform-overview",
      "developers",
    );
    expect(md).toContain("Memorix");
  });
});
