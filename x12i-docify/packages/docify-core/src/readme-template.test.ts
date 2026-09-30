import { describe, expect, it } from "vitest";
import {
  checkReadmeShape,
  knowledgePackageReadme,
  libraryRootReadme,
} from "./readme-template.js";

describe("readme templates", () => {
  it("library root is exactly two non-empty lines", () => {
    const md = libraryRootReadme({
      product: "KnowX",
      knowledgePackage: "@x12i/knowx-docs",
    });
    expect(checkReadmeShape(md, "library-root")).toEqual([]);
    expect(md).toContain("@x12i/knowx-docs");
    expect(md).toMatch(/Docify/i);
  });

  it("knowledge package is exactly two non-empty lines", () => {
    const md = knowledgePackageReadme({
      product: "KnowX",
      knowledgePackage: "@x12i/knowx-docs",
    });
    expect(checkReadmeShape(md, "knowledge-package")).toEqual([]);
  });

  it("flags long manuals", () => {
    const issues = checkReadmeShape(
      `# Title\n\nLine two\n\n## Extra\n\nMore\n`,
      "library-root",
    );
    expect(issues.some((i) => i.code === "readme-too-long")).toBe(true);
    expect(issues.some((i) => i.code === "readme-not-manual")).toBe(true);
  });
});
