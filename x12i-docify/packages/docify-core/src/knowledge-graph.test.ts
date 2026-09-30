import { describe, expect, it } from "vitest";
import {
  buildAuthoredKnowledgeGraph,
  formatKnowledgeGraphReport,
  neighborsOf,
  pathInKnowledgeGraph,
  queryKnowledgeGraph,
} from "./knowledge-graph.js";
import type { KnowledgeLibrary } from "./load-knowledge.js";

const knowledge = {
  concepts: [
    {
      id: "a",
      title: "Alpha",
      summary: "First hub",
      problem: "p",
      why: "w",
      mentalModel: "m",
      guideIds: ["g1"],
      exampleIds: ["e1"],
      related: ["b"],
      audiences: ["developers"],
      prerequisites: [],
      next: [],
      tags: [],
    },
    {
      id: "b",
      title: "Beta",
      summary: "Second hub",
      problem: "p",
      why: "w",
      mentalModel: "m",
      guideIds: ["g1"],
      exampleIds: ["e1"],
      related: ["a"],
      audiences: ["developers"],
      prerequisites: [],
      next: [],
      tags: [],
    },
    {
      id: "lonely",
      title: "Lonely",
      summary: "No links",
      audiences: ["developers"],
      related: [],
      prerequisites: [],
      next: [],
      guideIds: [],
      exampleIds: [],
      tags: [],
    },
  ],
  guides: [
    {
      id: "g1",
      title: "Do G1",
      summary: "How to G1",
      why: "because",
      conceptIds: ["a"],
      exampleIds: ["e1"],
      audiences: ["developers"],
      related: [],
      prerequisites: [],
      tags: [],
    },
  ],
  scenarios: [],
  decisions: [],
  glossary: [],
  visuals: [],
  diagrams: [],
  plantuml: [],
  relationships: [
    {
      id: "a-to-b",
      type: "prerequisiteOf",
      from: "a",
      to: "b",
    },
  ],
  tutorials: [],
  examples: [
    {
      id: "e1",
      title: "Example 1",
      purpose: "show link",
      audiences: ["developers"],
      related: [],
      tags: [],
    },
  ],
  sampleData: [],
  uiClients: [],
  apis: [],
  snippets: [],
  markdownBodies: {},
} as unknown as KnowledgeLibrary;

describe("buildAuthoredKnowledgeGraph", () => {
  it("builds nodes, edges, degrees, and report", () => {
    const graph = buildAuthoredKnowledgeGraph({
      product: "demo",
      generatedAt: "2026-08-05T00:00:00.000Z",
      knowledge,
    });
    expect(graph.provenance).toBe("authored");
    expect(graph.nodes.length).toBeGreaterThanOrEqual(5);
    expect(graph.edges.length).toBeGreaterThan(0);
    expect(graph.stats.godNodes[0]?.degree).toBeGreaterThan(0);
    expect(graph.nodes.find((n) => n.id === "lonely")?.degree).toBe(0);
    expect(graph.nodes.find((n) => n.id === "lonely")?.incompleteTopicHub).toBe(
      true,
    );

    const report = formatKnowledgeGraphReport(graph);
    expect(report).toContain("authored");

    const hits = queryKnowledgeGraph(graph, "alpha");
    expect(hits.some((h) => h.id === "a")).toBe(true);

    const neigh = neighborsOf(graph, "a");
    expect(neigh.length).toBeGreaterThan(0);

    const path = pathInKnowledgeGraph(graph, "a", "b");
    expect(path).not.toBeNull();
    expect(path![0].nodeId).toBe("a");
    expect(path![path!.length - 1].nodeId).toBe("b");
  });
});
