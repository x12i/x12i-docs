import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  resolveDocsStamp,
  resolveKnowledgePackageVersion,
  stampSiteConfig,
} from "./docs-stamp.js";
import { emitOpenKnowledge } from "./emit-knowledge.js";
import { buildContentBundle } from "./build-bundle.js";

const site = {
  product: "demo",
  brand: "DEMO · DOCS",
  brandAccent: "docs",
  siteUrl: "https://docs.demo.example",
  knowledgePackage: "@example/demo-docs",
  footer: "demo docs",
};

const catalog = {
  roles: [
    {
      id: "developers" as const,
      label: "Developers",
      tagline: "Build",
      description: "Integrators",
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
      audiences: ["developers"] as ("developers" | "builders")[],
      status: "available" as const,
      kicker: "CASE · 00",
      title: "First Book",
      blurb: "First",
      tags: ["start"],
      color: "#16324f",
      dir: "00-first",
    },
  ],
};

const useCases = { useCases: [] as never[] };

const emptyKnowledge = {
  concepts: [],
  guides: [],
  scenarios: [],
  decisions: [],
  glossary: [],
  visuals: [],
  diagrams: [],
  plantuml: [],
  relationships: [],
  tutorials: [],
  examples: [],
  sampleData: [],
  uiClients: [],
  apis: [],
  snippets: [],
  markdownBodies: {},
};

describe("docs-stamp", () => {
  it("resolves knowledge package version from packages/*", () => {
    const root = mkdtempSync(join(tmpdir(), "docify-stamp-"));
    mkdirSync(join(root, "packages", "demo-docs"), { recursive: true });
    writeFileSync(
      join(root, "packages", "demo-docs", "package.json"),
      JSON.stringify({ name: "@example/demo-docs", version: "9.8.7" }),
    );
    expect(resolveKnowledgePackageVersion(root, "@example/demo-docs")).toBe(
      "9.8.7",
    );
  });

  it("stampSiteConfig injects version and updatedAt", () => {
    const stamped = stampSiteConfig(site, {
      packageVersion: "1.2.3",
      generatedAt: "2026-07-30T12:00:00.000Z",
      platformVersion: "1.3.0",
    });
    expect(stamped.packageVersion).toBe("1.2.3");
    expect(stamped.updatedAt).toBe("2026-07-30T12:00:00.000Z");
    expect(stamped.platformVersion).toBe("1.3.0");
  });

  it("resolveDocsStamp prefers explicit overrides", () => {
    const stamp = resolveDocsStamp({
      contentRoot: mkdtempSync(join(tmpdir(), "docify-stamp-empty-")),
      site,
      packageVersion: "0.0.1",
      generatedAt: "2026-01-01T00:00:00.000Z",
      platformVersion: "1.3.0",
    });
    expect(stamp).toEqual({
      packageVersion: "0.0.1",
      generatedAt: "2026-01-01T00:00:00.000Z",
      platformVersion: "1.3.0",
    });
  });
});

describe("emitOpenKnowledge stamp", () => {
  it("writes matching stamps into INDEX, SEARCH, and concept frontmatter", () => {
    const out = mkdtempSync(join(tmpdir(), "docify-emit-"));
    const stamp = {
      packageVersion: "2.0.0",
      generatedAt: "2026-07-30T15:00:00.000Z",
      platformVersion: "1.3.0",
    };
    const result = emitOpenKnowledge({
      outDir: out,
      site,
      catalog,
      useCases,
      knowledge: {
        ...emptyKnowledge,
        concepts: [
          {
            id: "explicit",
            title: "Explicit",
            summary: "Authored only",
            audiences: ["developers"],
            prerequisites: [],
            related: [],
            next: [],
          },
        ],
      },
      stamp,
    });

    expect(result.search.generatedAt).toBe(stamp.generatedAt);
    expect(result.indexMd).toContain("Version: `2.0.0`");
    expect(result.indexMd).toContain("Updated: `2026-07-30T15:00:00.000Z`");
    expect(result.indexMd).toContain("Platform: `@x12i/docify-export@1.3.0`");

    const concept = readFileSync(join(out, "agent", "concepts", "explicit.md"), "utf8");
    expect(concept).toContain('packageVersion: "2.0.0"');
    expect(concept).toContain('updatedAt: "2026-07-30T15:00:00.000Z"');

    const graph = JSON.parse(readFileSync(join(out, "GRAPH.json"), "utf8"));
    expect(graph.provenance).toBe("authored");
    expect(graph.nodes.some((n: { id: string }) => n.id === "explicit")).toBe(
      true,
    );
    expect(result.manifestExtras.indexes?.graphJson).toBe("GRAPH.json");
    expect(existsSync(join(out, "GRAPH_REPORT.md"))).toBe(true);
  });
});

describe("buildContentBundle stamp", () => {
  it("writes packageVersion/generatedAt into site.json and agent-manifest", async () => {
    const root = mkdtempSync(join(tmpdir(), "docify-bundle-"));
    const out = join(root, "out");
    mkdirSync(join(root, "00-first", "developers"), { recursive: true });
    writeFileSync(
      join(root, "00-first", "developers", "BOOK.md"),
      "# First\n\n## Chapter one\n\nBody.\n",
    );
    mkdirSync(join(root, "packages", "demo-docs"), { recursive: true });
    writeFileSync(
      join(root, "packages", "demo-docs", "package.json"),
      JSON.stringify({ name: "@example/demo-docs", version: "3.1.4" }),
    );

    const { manifest } = await buildContentBundle({
      contentRoot: root,
      outDir: out,
      catalog,
      useCases,
      site,
      knowledge: emptyKnowledge,
      validate: false,
      tryPdf: false,
      stamp: {
        generatedAt: "2026-07-30T16:00:00.000Z",
        platformVersion: "1.3.0",
      },
    });

    expect(manifest.packageVersion).toBe("3.1.4");
    expect(manifest.generatedAt).toBe("2026-07-30T16:00:00.000Z");
    expect(manifest.platformVersion).toBe("1.3.0");

    const siteJson = JSON.parse(readFileSync(join(out, "site.json"), "utf8"));
    expect(siteJson.packageVersion).toBe("3.1.4");
    expect(siteJson.updatedAt).toBe("2026-07-30T16:00:00.000Z");

    const search = JSON.parse(readFileSync(join(out, "SEARCH.json"), "utf8"));
    expect(search.generatedAt).toBe(manifest.generatedAt);
  });
});
