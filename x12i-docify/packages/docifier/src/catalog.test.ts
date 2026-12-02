import { describe, expect, it } from "vitest";
import type { PackageSnapshot } from "@x12i/docifier-reader";
import { catalogNodeId, compileCatalog } from "./catalog.js";

function snapshot(): PackageSnapshot & { files: Record<string, string> } {
  return {
    id: "memorix@1.0.0",
    slug: "memorix",
    name: "@x12i/memorix-docs",
    version: "1.0.0",
    product: "memorix",
    graphId: "docify",
    catalog: { roles: [], families: [], books: [] },
    useCases: { useCases: [] },
    site: {
      product: "memorix",
      brand: "Memorix",
      brandAccent: "docs",
      siteUrl: "https://docs.memorix.example",
      knowledgePackage: "@x12i/memorix-docs",
    },
    manifest: {
      version: 1,
      product: "memorix",
      site: "https://docs.memorix.example",
      knowledgePackage: "@x12i/memorix-docs",
      roles: [],
      books: [],
      useCases: [],
    },
    knowledge: {
      concepts: [
        {
          id: "revisions",
          type: "concept",
          title: "Revisions",
          summary: "Record revisions",
          why: "Conflicts happen",
          guideIds: ["how"],
        },
      ],
      guides: [
        {
          id: "how",
          type: "guide",
          title: "How to revise",
          summary: "Write a revision",
          outcome: "A new revision",
          steps: [{ title: "Write", body: "Send the patch" }],
          conceptIds: ["revisions"],
        },
      ],
    },
    graph: {
      version: 1,
      product: "memorix",
      generatedAt: "2026-10-01T00:00:00.000Z",
      provenance: "authored",
      nodes: [
        { id: "revisions", type: "concept", title: "Revisions", summary: "Record revisions", degree: 1 },
        { id: "how", type: "guide", title: "How to revise", summary: "Write a revision", degree: 1 },
      ],
      edges: [
        { id: "e1", type: "related", from: "revisions", to: "how", source: "authored" },
      ],
      stats: {
        nodeCount: 2,
        edgeCount: 1,
        orphanCount: 0,
        incompleteTopicHubs: 0,
        communityCount: 1,
        godNodes: [],
        oneWayRelated: [],
      },
    },
    files: {
      "concept/revisions.md": "# Revisions\n\nA revision is a stored change.\n",
    },
  } as unknown as PackageSnapshot & { files: Record<string, string> };
}

describe("nexum catalog", () => {
  it("mints typed node ids and retargets docify relations off entity placeholders", () => {
    const compiled = compileCatalog(snapshot());
    const concept = catalogNodeId("concept", "memorix", "revisions");
    const guide = catalogNodeId("guide", "memorix", "how");
    const pkg = catalogNodeId("knowledge-package", "memorix", "memorix");
    expect(compiled.nodes.map((node) => node.id)).toContain(concept);
    expect(compiled.nodes.map((node) => node.id)).toContain(guide);
    expect(compiled.nodes.map((node) => node.id)).toContain(pkg);
    expect(compiled.nodes.some((node) => node.id.startsWith("entity:"))).toBe(false);
    expect(
      compiled.edges.some(
        (edge) => edge.source === concept && edge.target === guide && edge.relation === "related_to",
      ),
    ).toBe(true);
    expect(compiled.edges.some((edge) => edge.target.startsWith("entity:"))).toBe(false);
    expect(compiled.objectTypes.some((type) => type.id === "knowledge-package" && type.graphId === "docify")).toBe(
      true,
    );
  });
});
