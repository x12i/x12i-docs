import { describe, expect, it } from "vitest";
import { createDocifySdk } from "./create-sdk.js";

describe("createDocifySdk meta", () => {
  it("returns packageVersion and generatedAt from the stamped manifest", () => {
    const sdk = createDocifySdk({
      catalog: { roles: [], families: [], books: [] },
      useCases: { useCases: [] },
      site: {
        product: "demo",
        brand: "DEMO",
        brandAccent: "docs",
        siteUrl: "https://docs.demo.example",
        knowledgePackage: "@example/demo-docs",
        packageVersion: "1.0.0",
        updatedAt: "2026-07-29T00:00:00.000Z",
      },
      manifest: {
        version: 1,
        product: "demo",
        site: "https://docs.demo.example",
        knowledgePackage: "@example/demo-docs",
        packageVersion: "4.5.6",
        generatedAt: "2026-07-30T10:00:00.000Z",
        platformVersion: "1.3.0",
        roles: [],
        books: [],
        useCases: [],
        concepts: [],
        guides: [],
        scenarios: [],
        decisions: [],
        glossary: [],
        visuals: [],
        diagrams: [],
        relationships: [],
        tutorials: [],
        examples: [],
        sampleData: [],
        uiClients: [],
        apis: [],
        packs: [],
      },
      files: {},
      search: {
        version: 1,
        product: "demo",
        generatedAt: "2026-07-30T10:00:00.000Z",
        records: [],
      },
    });

    expect(sdk.meta()).toEqual({
      product: "demo",
      knowledgePackage: "@example/demo-docs",
      packageVersion: "4.5.6",
      generatedAt: "2026-07-30T10:00:00.000Z",
      platformVersion: "1.3.0",
    });
  });

  it("exposes authored graph neighbors and path", () => {
    const graph = {
      version: 1 as const,
      product: "demo",
      generatedAt: "2026-08-05T00:00:00.000Z",
      provenance: "authored" as const,
      nodes: [
        {
          id: "a",
          type: "concept" as const,
          title: "A",
          summary: "A",
          degree: 1,
          community: 0,
        },
        {
          id: "b",
          type: "guide" as const,
          title: "B",
          summary: "B",
          degree: 1,
          community: 0,
        },
      ],
      edges: [
        {
          id: "e1",
          type: "hasGuide",
          from: "a",
          to: "b",
          source: "authored" as const,
        },
      ],
      stats: {
        nodeCount: 2,
        edgeCount: 1,
        orphanCount: 0,
        incompleteTopicHubs: 0,
        communityCount: 1,
        godNodes: [{ id: "a", type: "concept", title: "A", degree: 1 }],
        oneWayRelated: [],
      },
    };
    const sdk = createDocifySdk({
      catalog: { roles: [], families: [], books: [] },
      useCases: { useCases: [] },
      site: {
        product: "demo",
        brand: "DEMO",
        brandAccent: "docs",
        siteUrl: "https://docs.demo.example",
        knowledgePackage: "@example/demo-docs",
      },
      manifest: {
        version: 1,
        product: "demo",
        site: "https://docs.demo.example",
        knowledgePackage: "@example/demo-docs",
        roles: [],
        books: [],
        useCases: [],
        concepts: [],
        guides: [],
        scenarios: [],
        decisions: [],
        glossary: [],
        visuals: [],
        diagrams: [],
        relationships: [],
        tutorials: [],
        examples: [],
        sampleData: [],
        uiClients: [],
        apis: [],
        packs: [],
      },
      files: {},
      graph,
    });
    expect(sdk.graph()?.nodes).toHaveLength(2);
    expect(sdk.neighbors("a")).toHaveLength(1);
    expect(sdk.path("a", "b")?.[1]?.nodeId).toBe("b");
    expect(sdk.queryGraph("A")[0]?.id).toBe("a");
  });
});
