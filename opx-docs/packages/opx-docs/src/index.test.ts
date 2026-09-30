import { describe, expect, it } from "vitest";
import { opxDocs } from "./index.js";

describe("opxDocs", () => {
  it("lists OpX use cases", () => {
    const ids = opxDocs.listUseCases().map((u) => u.id);
    expect(ids).toContain("install-opx-pack");
    expect(ids).toContain("wire-opx-source");
    expect(ids).toContain("run-opx-harness");
    expect(ids).toContain("validate-opx-goldens");
  });

  it("returns agent pack book markdown", () => {
    const md = opxDocs.getBookMarkdown("00-opx-agent-pack", "developers");
    expect(md).toContain("opx-source");
    expect(md).toContain("memorix-opx-pack");
    expect(md).toContain('agentIds: ["opx"]');
  });
});
