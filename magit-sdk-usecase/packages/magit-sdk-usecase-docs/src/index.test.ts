import { describe, expect, it } from "vitest";
import { magitSdkUsecaseDocs } from "./index.js";

describe("magitSdkUsecaseDocs", () => {
  it("lists the Memorix Magit embed use case", () => {
    const ids = magitSdkUsecaseDocs.listUseCases().map((u) => u.id);
    expect(ids).toContain("memorix-embeds-magit-sdk");
  });

  it("returns embed book markdown", () => {
    const md = magitSdkUsecaseDocs.getBookMarkdown("01-embed-as-sdk", "developers");
    expect(md).toContain("MagitPackService");
    expect(md).toContain("storeSelector");
    expect(md).toContain("Mode A");
  });
});
