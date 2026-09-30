import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assembleLibraryMarkdown } from "./build-bundle.js";

const catalog = {
  roles: [
    {
      id: "developers" as const,
      label: "Developers",
      tagline: "Build",
      description: "Integrators",
    },
    {
      id: "builders" as const,
      label: "Builders",
      tagline: "Studio",
      description: "Studio users",
    },
  ],
  families: [
    {
      id: "demo",
      name: "Demo",
      tagline: "t",
      description: "d",
      color: "#16324f",
    },
  ],
  books: [
    {
      id: "00-first",
      familyId: "demo",
      audiences: ["developers", "builders"] as ("developers" | "builders")[],
      status: "available" as const,
      kicker: "CASE · 00",
      title: "First Book",
      blurb: "First",
      tags: ["start"],
      color: "#16324f",
      dir: "00-first",
    },
    {
      id: "01-second",
      familyId: "demo",
      audiences: ["developers"] as ("developers" | "builders")[],
      status: "available" as const,
      kicker: "CASE · 01",
      title: "Second Book",
      blurb: "Second",
      tags: [],
      color: "#16324f",
      dir: "01-second",
    },
  ],
};

function seedBooks(root: string) {
  for (const book of catalog.books) {
    for (const audience of book.audiences) {
      const dir = join(root, book.dir, audience);
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        join(dir, "BOOK.md"),
        `# ${book.title} — ${audience}\n\n## Chapter one\n\nBody for ${book.id}/${audience}.\n`,
      );
    }
  }
}

describe("assembleLibraryMarkdown", () => {
  it("concatenates all books in catalog order with separators", () => {
    const root = mkdtempSync(join(tmpdir(), "docify-lib-"));
    seedBooks(root);
    const { markdown, missing } = assembleLibraryMarkdown(catalog, root, "all", {
      product: "Demo",
    });
    expect(missing).toEqual([]);
    expect(markdown).toContain("# Demo — complete library (all audiences)");
    expect(markdown).toContain("## Table of contents");
    expect(markdown.indexOf("First Book")).toBeLessThan(
      markdown.indexOf("Second Book"),
    );
    expect(markdown).toContain("# First Book — developers");
    expect(markdown).toContain("# First Book — builders");
    expect(markdown).toContain("# Second Book — developers");
    expect(markdown).toContain("Body for 00-first/developers");
    expect(markdown).not.toContain("Body for 01-second/builders");
  });

  it("scopes to a single audience", () => {
    const root = mkdtempSync(join(tmpdir(), "docify-lib-aud-"));
    seedBooks(root);
    const { markdown, missing } = assembleLibraryMarkdown(
      catalog,
      root,
      "builders",
      { product: "Demo" },
    );
    expect(missing).toEqual([]);
    expect(markdown).toContain("complete library (builders)");
    expect(markdown).toContain("# First Book — builders");
    expect(markdown).not.toContain("# First Book — developers");
    expect(markdown).not.toContain("Second Book");
  });
});
