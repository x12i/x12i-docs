import type { KnowledgeLibrary } from "./load-knowledge.js";
import type { KnowledgeRelationship } from "./knowledge-schema.js";
import { topicClusterGaps } from "./validate.js";

/** Authored product-knowledge graph (never discovered from repo source). */
export type KnowledgeGraphProvenance = "authored";

export type KnowledgeGraphNodeType =
  | "concept"
  | "guide"
  | "scenario"
  | "decision"
  | "example"
  | "diagram"
  | "plantuml"
  | "tutorial"
  | "glossary"
  | "use-case"
  | "book"
  | "visual"
  | "sample-data"
  | "ui-client"
  | "api";

export type KnowledgeGraphNode = {
  id: string;
  type: KnowledgeGraphNodeType;
  title: string;
  summary: string;
  path?: string;
  webPath?: string;
  degree: number;
  /** Connected-component community id (0-based), computed from undirected edges. */
  community?: number;
  incompleteTopicHub?: boolean;
};

export type KnowledgeGraphEdge = {
  id: string;
  type: string;
  from: string;
  to: string;
  label?: string;
  description?: string;
  /** Always authored for product knowledge graphs. */
  source: KnowledgeGraphProvenance;
};

export type KnowledgeGraphStats = {
  nodeCount: number;
  edgeCount: number;
  orphanCount: number;
  incompleteTopicHubs: number;
  communityCount: number;
  godNodes: Array<{ id: string; type: string; title: string; degree: number }>;
  oneWayRelated: Array<{ from: string; to: string }>;
};

export type KnowledgeGraph = {
  version: 1;
  product: string;
  generatedAt: string;
  /** Machine-readable marker for agents. */
  provenance: KnowledgeGraphProvenance;
  nodes: KnowledgeGraphNode[];
  edges: KnowledgeGraphEdge[];
  stats: KnowledgeGraphStats;
};

export type BuildKnowledgeGraphOptions = {
  product: string;
  generatedAt?: string;
  knowledge: KnowledgeLibrary;
  useCases?: Array<{
    id: string;
    title: string;
    goal?: string;
    expectedOutcome?: string;
    alsoSee?: string[];
  }>;
  books?: Array<{ id: string; title: string; blurb?: string }>;
};

function pathFor(type: KnowledgeGraphNodeType, id: string): string {
  switch (type) {
    case "concept":
      return `concepts/${id}.md`;
    case "guide":
      return `guides/${id}.md`;
    case "scenario":
      return `scenarios/${id}.md`;
    case "decision":
      return `decisions/${id}.md`;
    case "example":
      return `examples/${id}.md`;
    case "diagram":
    case "plantuml":
      return `diagrams/${id}.md`;
    case "tutorial":
      return `tutorials/${id}.md`;
    case "glossary":
      return `glossary/${id}.md`;
    case "use-case":
      return `use-cases/${id}.md`;
    case "book":
      return `books/${id}/`;
    case "visual":
      return `visuals/${id}.md`;
    case "sample-data":
      return `sample-data/${id}.md`;
    case "ui-client":
      return `ui/clients/${id}.md`;
    case "api":
      return `apis/${id}.md`;
    default:
      return `${type}/${id}.md`;
  }
}

function webPathFor(type: KnowledgeGraphNodeType, id: string): string | undefined {
  switch (type) {
    case "concept":
      return `/concepts/${id}`;
    case "guide":
      return `/guides/${id}`;
    case "scenario":
      return `/scenarios/${id}`;
    case "example":
      return `/examples/${id}`;
    case "diagram":
    case "plantuml":
      return `/diagrams/${id}`;
    case "tutorial":
      return `/tutorials/${id}`;
    case "use-case":
      return `/use-cases#${id}`;
    case "book":
      return `/books/${id}`;
    default:
      return undefined;
  }
}

function ensureNode(
  map: Map<string, KnowledgeGraphNode>,
  id: string,
  type: KnowledgeGraphNodeType,
  title: string,
  summary: string,
): void {
  if (map.has(id)) return;
  map.set(id, {
    id,
    type,
    title,
    summary,
    path: pathFor(type, id),
    webPath: webPathFor(type, id),
    degree: 0,
  });
}

function pushEdge(
  edges: KnowledgeGraphEdge[],
  seen: Set<string>,
  edge: Omit<KnowledgeGraphEdge, "source">,
): void {
  const key = `${edge.type}|${edge.from}|${edge.to}|${edge.id}`;
  if (seen.has(key)) return;
  seen.add(key);
  edges.push({ ...edge, source: "authored" });
}

/**
 * Build an undirected connected-component label for each node id that has edges.
 * Isolated nodes get their own community.
 */
function assignCommunities(
  nodeIds: string[],
  edges: KnowledgeGraphEdge[],
): Map<string, number> {
  const adj = new Map<string, Set<string>>();
  for (const id of nodeIds) adj.set(id, new Set());
  for (const e of edges) {
    if (!adj.has(e.from)) adj.set(e.from, new Set());
    if (!adj.has(e.to)) adj.set(e.to, new Set());
    adj.get(e.from)!.add(e.to);
    adj.get(e.to)!.add(e.from);
  }
  const community = new Map<string, number>();
  let next = 0;
  for (const id of nodeIds) {
    if (community.has(id)) continue;
    const cid = next++;
    const queue = [id];
    community.set(id, cid);
    while (queue.length) {
      const cur = queue.shift()!;
      for (const n of adj.get(cur) ?? []) {
        if (community.has(n)) continue;
        community.set(n, cid);
        queue.push(n);
      }
    }
  }
  return community;
}

/**
 * Build GRAPH.json structure from explicitly authored knowledge only.
 */
export function buildAuthoredKnowledgeGraph(
  opts: BuildKnowledgeGraphOptions,
): KnowledgeGraph {
  const k = opts.knowledge;
  const generatedAt = opts.generatedAt ?? new Date().toISOString();
  const nodes = new Map<string, KnowledgeGraphNode>();
  const edges: KnowledgeGraphEdge[] = [];
  const seen = new Set<string>();

  for (const c of k.concepts) {
    ensureNode(nodes, c.id, "concept", c.title, c.summary);
  }
  for (const g of k.guides) {
    ensureNode(nodes, g.id, "guide", g.title, g.summary);
  }
  for (const s of k.scenarios) {
    ensureNode(nodes, s.id, "scenario", s.title, s.summary);
  }
  for (const d of k.decisions) {
    ensureNode(nodes, d.id, "decision", d.title, d.summary);
  }
  for (const e of k.examples) {
    ensureNode(nodes, e.id, "example", e.title, e.purpose);
  }
  for (const d of k.diagrams) {
    ensureNode(nodes, d.id, "diagram", d.title, d.summary);
  }
  for (const p of k.plantuml || []) {
    ensureNode(nodes, p.id, "plantuml", p.title, p.summary);
  }
  for (const t of k.tutorials) {
    ensureNode(nodes, t.id, "tutorial", t.title, t.summary);
  }
  for (const g of k.glossary) {
    ensureNode(nodes, g.id, "glossary", g.term, g.meaning);
  }
  for (const v of k.visuals) {
    ensureNode(nodes, v.id, "visual", v.caption, v.whyItMatters);
  }
  for (const s of k.sampleData) {
    ensureNode(
      nodes,
      s.id,
      "sample-data",
      s.id,
      s.purpose ?? "",
    );
  }
  for (const c of k.uiClients) {
    ensureNode(nodes, c.id, "ui-client", c.title, c.summary);
  }
  for (const a of k.apis) {
    ensureNode(nodes, a.id, "api", a.title, a.summary);
  }
  for (const uc of opts.useCases ?? []) {
    ensureNode(
      nodes,
      uc.id,
      "use-case",
      uc.title,
      uc.expectedOutcome ?? uc.goal ?? "",
    );
  }
  for (const b of opts.books ?? []) {
    ensureNode(nodes, b.id, "book", b.title, b.blurb ?? "");
  }

  let edgeSeq = 0;
  const nextId = (prefix: string) => `${prefix}-${++edgeSeq}`;

  for (const c of k.concepts) {
    for (const g of c.guideIds ?? []) {
      if (!nodes.has(g)) continue;
      pushEdge(edges, seen, {
        id: nextId("concept-guide"),
        type: "hasGuide",
        from: c.id,
        to: g,
        label: "how-to",
      });
    }
    for (const e of c.exampleIds ?? []) {
      if (!nodes.has(e)) continue;
      pushEdge(edges, seen, {
        id: nextId("concept-example"),
        type: "demonstratedBy",
        from: c.id,
        to: e,
      });
    }
    for (const d of c.diagramIds ?? []) {
      if (!nodes.has(d)) continue;
      pushEdge(edges, seen, {
        id: nextId("concept-diagram"),
        type: "illustratedBy",
        from: c.id,
        to: d,
      });
    }
    for (const r of c.related ?? []) {
      if (!nodes.has(r)) continue;
      pushEdge(edges, seen, {
        id: nextId("related"),
        type: "relatedTo",
        from: c.id,
        to: r,
      });
    }
    for (const p of c.prerequisites ?? []) {
      if (!nodes.has(p)) continue;
      pushEdge(edges, seen, {
        id: nextId("prereq"),
        type: "prerequisiteOf",
        from: p,
        to: c.id,
      });
    }
    for (const n of c.next ?? []) {
      if (!nodes.has(n)) continue;
      pushEdge(edges, seen, {
        id: nextId("next"),
        type: "followedBy",
        from: c.id,
        to: n,
      });
    }
  }

  for (const g of k.guides) {
    for (const c of g.conceptIds ?? []) {
      if (!nodes.has(c)) continue;
      pushEdge(edges, seen, {
        id: nextId("guide-concept"),
        type: "explains",
        from: g.id,
        to: c,
        label: "what-is",
      });
    }
    for (const e of g.exampleIds ?? []) {
      if (!nodes.has(e)) continue;
      pushEdge(edges, seen, {
        id: nextId("guide-example"),
        type: "demonstratedBy",
        from: g.id,
        to: e,
      });
    }
    for (const r of g.related ?? []) {
      if (!nodes.has(r)) continue;
      pushEdge(edges, seen, {
        id: nextId("related"),
        type: "relatedTo",
        from: g.id,
        to: r,
      });
    }
    for (const p of g.prerequisites ?? []) {
      if (!nodes.has(p)) continue;
      pushEdge(edges, seen, {
        id: nextId("prereq"),
        type: "prerequisiteOf",
        from: p,
        to: g.id,
      });
    }
  }

  for (const s of k.scenarios) {
    for (const p of s.paths ?? []) {
      for (const g of p.guideIds ?? []) {
        if (!nodes.has(g)) continue;
        pushEdge(edges, seen, {
          id: nextId("scenario-guide"),
          type: "usesGuide",
          from: s.id,
          to: g,
        });
      }
    }
  }

  for (const rel of k.relationships as KnowledgeRelationship[]) {
    if (!nodes.has(rel.from) || !nodes.has(rel.to)) continue;
    pushEdge(edges, seen, {
      id: rel.id || nextId("rel"),
      type: String(rel.type),
      from: rel.from,
      to: rel.to,
      label: rel.label,
      description: rel.description,
    });
  }

  for (const d of k.diagrams) {
    for (const n of d.nodes) {
      const target =
        n.conceptId || n.guideId || n.scenarioId || n.decisionId || n.useCaseId;
      if (target && nodes.has(target)) {
        pushEdge(edges, seen, {
          id: nextId("diagram-ref"),
          type: "diagramNode",
          from: d.id,
          to: target,
          label: n.label,
        });
      }
    }
    for (const r of d.related ?? []) {
      if (!nodes.has(r)) continue;
      pushEdge(edges, seen, {
        id: nextId("related"),
        type: "relatedTo",
        from: d.id,
        to: r,
      });
    }
  }

  for (const uc of opts.useCases ?? []) {
    for (const r of uc.alsoSee ?? []) {
      if (!nodes.has(r)) continue;
      pushEdge(edges, seen, {
        id: nextId("use-case-see"),
        type: "relatedTo",
        from: uc.id,
        to: r,
      });
    }
  }

  const degree = new Map<string, number>();
  for (const id of nodes.keys()) degree.set(id, 0);
  for (const e of edges) {
    degree.set(e.from, (degree.get(e.from) ?? 0) + 1);
    degree.set(e.to, (degree.get(e.to) ?? 0) + 1);
  }

  const incomplete = new Set(
    topicClusterGaps(k)
      .filter((r) => !r.complete)
      .map((r) => r.conceptId),
  );

  const communities = assignCommunities([...nodes.keys()], edges);
  const communityIds = new Set(communities.values());

  const nodeList = [...nodes.values()].map((n) => ({
    ...n,
    degree: degree.get(n.id) ?? 0,
    community: communities.get(n.id),
    incompleteTopicHub:
      n.type === "concept" ? incomplete.has(n.id) : undefined,
  }));

  const oneWayRelated: Array<{ from: string; to: string }> = [];
  const relatedPairs = edges.filter((e) => e.type === "relatedTo");
  for (const e of relatedPairs) {
    const back = relatedPairs.some(
      (x) => x.from === e.to && x.to === e.from,
    );
    if (!back) oneWayRelated.push({ from: e.from, to: e.to });
  }

  const orphans = nodeList.filter((n) => n.degree === 0);
  const godNodes = [...nodeList]
    .filter((n) => n.degree > 0)
    .sort((a, b) => b.degree - a.degree)
    .slice(0, 12)
    .map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      degree: n.degree,
    }));

  return {
    version: 1,
    product: opts.product,
    generatedAt,
    provenance: "authored",
    nodes: nodeList,
    edges,
    stats: {
      nodeCount: nodeList.length,
      edgeCount: edges.length,
      orphanCount: orphans.length,
      incompleteTopicHubs: incomplete.size,
      communityCount: communityIds.size,
      godNodes,
      oneWayRelated: oneWayRelated.slice(0, 50),
    },
  };
}

/** Markdown report for agents (GRAPH_REPORT.md). */
export function formatKnowledgeGraphReport(graph: KnowledgeGraph): string {
  const lines = [
    `# ${graph.product} — knowledge graph report`,
    "",
    `Generated: \`${graph.generatedAt}\``,
    `Provenance: **${graph.provenance}** (product knowledge only — not a repository / code map)`,
    "",
    "## Summary",
    "",
    `- Nodes: ${graph.stats.nodeCount}`,
    `- Edges: ${graph.stats.edgeCount}`,
    `- Orphans (degree 0): ${graph.stats.orphanCount}`,
    `- Incomplete topic hubs: ${graph.stats.incompleteTopicHubs}`,
    `- Connected communities: ${graph.stats.communityCount}`,
    "",
    "## God nodes (most connected)",
    "",
  ];
  if (!graph.stats.godNodes.length) {
    lines.push("_No edges yet — author relationships, guideIds, and related links._", "");
  } else {
    for (const n of graph.stats.godNodes) {
      lines.push(
        `- \`${n.id}\` (${n.type}) — **${n.title}** — degree ${n.degree}`,
      );
    }
    lines.push("");
  }

  const incomplete = graph.nodes.filter((n) => n.incompleteTopicHub);
  lines.push("## Incomplete topic hubs", "");
  if (!incomplete.length) {
    lines.push("_All concept hubs report complete for gap matrix fields._", "");
  } else {
    for (const n of incomplete) {
      lines.push(`- \`${n.id}\` — ${n.title}`);
    }
    lines.push("");
    lines.push("Run `docify gaps` for the full cluster matrix.", "");
  }

  const orphans = graph.nodes.filter((n) => n.degree === 0).slice(0, 40);
  lines.push("## Orphan nodes (no edges)", "");
  if (!orphans.length) {
    lines.push("_None._", "");
  } else {
    for (const n of orphans) {
      lines.push(`- \`${n.id}\` (${n.type}) — ${n.title}`);
    }
    if (graph.stats.orphanCount > orphans.length) {
      lines.push(`- … and ${graph.stats.orphanCount - orphans.length} more`);
    }
    lines.push("");
  }

  lines.push("## One-way `relatedTo` edges", "");
  if (!graph.stats.oneWayRelated.length) {
    lines.push("_None (or no relatedTo edges)._", "");
  } else {
    for (const p of graph.stats.oneWayRelated) {
      lines.push(`- \`${p.from}\` → \`${p.to}\``);
    }
    lines.push("");
  }

  lines.push(
    "## Using this graph",
    "",
    "- Prefer `GRAPH.json` for neighbor / path queries (SDK: `graph()`, `neighbors()`, `path()`).",
    "- Prefer `SEARCH.json` for text search and `INDEX.md` for browsing.",
    "- Code topology tools (e.g. Graphify) are optional authoring sidecars — never product truth.",
    "",
  );

  return lines.join("\n");
}

export function queryKnowledgeGraph(
  graph: KnowledgeGraph,
  q: string,
  limit = 25,
): KnowledgeGraphNode[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return graph.nodes.slice(0, limit);
  const scored = graph.nodes
    .map((n) => {
      const blob = `${n.id} ${n.type} ${n.title} ${n.summary}`.toLowerCase();
      let score = 0;
      if (n.id.toLowerCase() === needle) score += 100;
      if (n.id.toLowerCase().includes(needle)) score += 40;
      if (n.title.toLowerCase().includes(needle)) score += 30;
      if (blob.includes(needle)) score += 10;
      for (const part of needle.split(/\s+/)) {
        if (part && blob.includes(part)) score += 2;
      }
      return { n, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.n.degree - a.n.degree);
  return scored.slice(0, limit).map((x) => x.n);
}

export function neighborsOf(
  graph: KnowledgeGraph,
  id: string,
): Array<{ edge: KnowledgeGraphEdge; node: KnowledgeGraphNode; direction: "out" | "in" }> {
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const out: Array<{
    edge: KnowledgeGraphEdge;
    node: KnowledgeGraphNode;
    direction: "out" | "in";
  }> = [];
  for (const e of graph.edges) {
    if (e.from === id && byId.has(e.to)) {
      out.push({ edge: e, node: byId.get(e.to)!, direction: "out" });
    } else if (e.to === id && byId.has(e.from)) {
      out.push({ edge: e, node: byId.get(e.from)!, direction: "in" });
    }
  }
  return out;
}

export type GraphPathStep = {
  nodeId: string;
  edge?: KnowledgeGraphEdge;
};

/** BFS shortest path on undirected authoring graph. */
export function pathInKnowledgeGraph(
  graph: KnowledgeGraph,
  from: string,
  to: string,
): GraphPathStep[] | null {
  if (from === to) {
    return graph.nodes.some((n) => n.id === from) ? [{ nodeId: from }] : null;
  }
  const adj = new Map<string, Array<{ next: string; edge: KnowledgeGraphEdge }>>();
  for (const e of graph.edges) {
    if (!adj.has(e.from)) adj.set(e.from, []);
    if (!adj.has(e.to)) adj.set(e.to, []);
    adj.get(e.from)!.push({ next: e.to, edge: e });
    adj.get(e.to)!.push({ next: e.from, edge: e });
  }
  if (!adj.has(from) && !graph.nodes.some((n) => n.id === from)) return null;
  if (!graph.nodes.some((n) => n.id === to)) return null;

  const prev = new Map<string, { from: string; edge: KnowledgeGraphEdge }>();
  const queue = [from];
  const seen = new Set([from]);
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur === to) break;
    for (const { next, edge } of adj.get(cur) ?? []) {
      if (seen.has(next)) continue;
      seen.add(next);
      prev.set(next, { from: cur, edge });
      queue.push(next);
    }
  }
  if (from !== to && !prev.has(to)) return null;

  const chain: string[] = [to];
  let cur = to;
  while (cur !== from) {
    const p = prev.get(cur);
    if (!p) return null;
    chain.push(p.from);
    cur = p.from;
  }
  chain.reverse();
  const result: GraphPathStep[] = [{ nodeId: chain[0] }];
  for (let i = 1; i < chain.length; i++) {
    const edge =
      graph.edges.find(
        (e) =>
          (e.from === chain[i - 1] && e.to === chain[i]) ||
          (e.from === chain[i] && e.to === chain[i - 1]),
      ) ?? prev.get(chain[i])?.edge;
    result.push({ nodeId: chain[i], edge });
  }
  return result;
}
