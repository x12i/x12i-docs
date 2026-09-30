import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  suggestTopicsFromGraphify,
  resolveGraphifyConfig,
} from "./graphify-assist.js";
import type { KnowledgeLibrary } from "@x12i/docify-core";

const emptyKnowledge = {
  concepts: [
    {
      id: "known-thing",
      title: "Known Thing",
      summary: "already docs",
      audiences: ["developers"],
      related: [],
      prerequisites: [],
      next: [],
      guideIds: [],
      exampleIds: [],
      tags: [],
    },
  ],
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
} as unknown as KnowledgeLibrary;

describe("graphify-assist", () => {
  it("suggests graphify god nodes missing from authored knowledge", () => {
    const root = mkdtempSync(join(tmpdir(), "docify-gfy-"));
    mkdirSync(root, { recursive: true });
    writeFileSync(
      join(root, "GRAPH_REPORT.md"),
      `# Report\n\n## God nodes\n\n- **AuthService** — degree 40\n- **known-thing** — degree 12\n`,
    );
    writeFileSync(
      join(root, "graph.json"),
      JSON.stringify({
        nodes: [
          { id: "auth-service", label: "AuthService", degree: 40 },
          { id: "known-thing", label: "Known Thing", degree: 12 },
          { id: "orphan-util", label: "orphanUtil", degree: 1 },
        ],
      }),
    );

    const suggestions = suggestTopicsFromGraphify({
      knowledge: emptyKnowledge,
      graphifyOut: root,
    });
    expect(suggestions.some((s) => /auth/i.test(s.id) || /auth/i.test(s.title))).toBe(
      true,
    );
    expect(suggestions.some((s) => s.id === "known-thing")).toBe(false);
  });

  it("resolves graphify config defaults", () => {
    const cfg = resolveGraphifyConfig(
      {
        product: { name: "Demo", slug: "demo" },
        content: { root: "." },
        build: { outputDir: "dist/web" },
        graphify: {
          enabled: true,
          roots: ["src"],
          outDir: "g-out",
          commitArtifact: false,
        },
      },
      "/tmp/lib",
    );
    expect(cfg.enabled).toBe(true);
    expect(cfg.roots[0]).toContain("src");
    expect(cfg.outDir).toContain("g-out");
  });
});
