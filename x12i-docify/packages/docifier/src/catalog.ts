import {
  buildAnalyzeDraft,
  stableNodeId,
  type DraftEdge,
  type DraftNode,
  type ObjectTypeDefinition,
} from "@x12i/nexum";
import type { PackageSnapshot } from "@x12i/docifier-reader";
import { DOCIFIER_OBJECT_TYPES } from "./object-types.js";

export type CatalogRecord = {
  type: string;
  id: string;
  title: string;
  summary?: string;
  guideIds?: string[];
  conceptIds?: string[];
};

export type CompiledCatalog = {
  graphId: string;
  objectTypes: ObjectTypeDefinition[];
  nodes: DraftNode[];
  edges: DraftEdge[];
};

type LooseRecord = {
  id?: string;
  title?: string;
  summary?: string;
  term?: string;
  guideIds?: string[];
  conceptIds?: string[];
};

const KNOWLEDGE_KEYS: Array<[string, string]> = [
  ["concepts", "concept"],
  ["guides", "guide"],
  ["scenarios", "scenario"],
  ["decisions", "decision"],
  ["glossary", "glossary"],
  ["visuals", "visual"],
  ["diagrams", "diagram"],
  ["plantuml", "plantuml"],
  ["tutorials", "tutorial"],
  ["examples", "example"],
  ["sampleData", "sample-data"],
  ["uiClients", "ui-client"],
  ["apis", "api"],
];

export function catalogNodeId(objectType: string, slug: string, recordId: string): string {
  if (objectType === "knowledge-package") return stableNodeId(objectType, slug);
  return stableNodeId(objectType, `${slug}:${recordId}`);
}

function asList(value: unknown): LooseRecord[] {
  return Array.isArray(value) ? (value as LooseRecord[]) : [];
}

export function recordsFromSnapshot(
  snapshot: Pick<PackageSnapshot, "knowledge" | "catalog" | "useCases" | "graph">,
): CatalogRecord[] {
  const records: CatalogRecord[] = [];
  for (const book of snapshot.catalog?.books ?? []) {
    records.push({ type: "book", id: book.id, title: book.title, summary: book.blurb });
  }
  for (const useCase of snapshot.useCases?.useCases ?? []) {
    records.push({ type: "use-case", id: useCase.id, title: useCase.title, summary: useCase.goal });
  }
  const knowledge = (snapshot.knowledge ?? {}) as Record<string, unknown>;
  for (const [key, type] of KNOWLEDGE_KEYS) {
    for (const item of asList(knowledge[key])) {
      const id = item.id ?? item.term;
      if (!id) continue;
      records.push({
        type,
        id,
        title: item.title ?? item.term ?? id,
        summary: item.summary,
        guideIds: item.guideIds,
        conceptIds: item.conceptIds,
      });
    }
  }
  for (const node of snapshot.graph?.nodes ?? []) {
    if (records.some((record) => record.type === node.type && record.id === node.id)) continue;
    records.push({ type: node.type, id: node.id, title: node.title, summary: node.summary });
  }
  return records;
}

function edge(source: string, target: string, relation: string, itemId: string): DraftEdge {
  return {
    id: `e-${source}-${relation}-${target}`,
    source,
    target,
    relation,
    direction: "directed",
    confidence: "EXTRACTED",
    confidenceScore: 1,
    extractionMethod: "docify-catalog",
    evidence: [{ sourceItemId: itemId, text: relation }],
  };
}

function mapId(id: string, known: Set<string>): string {
  if (id.startsWith("entity:") && known.has(id.slice("entity:".length))) {
    return id.slice("entity:".length);
  }
  return id;
}

function retarget(nodes: DraftNode[], edges: DraftEdge[], known: Set<string>): { nodes: DraftNode[]; edges: DraftEdge[] } {
  const kept = nodes.filter((node) => mapId(node.id, known) === node.id);
  const seen = new Set<string>();
  const unique: DraftNode[] = [];
  for (const node of kept) {
    if (seen.has(node.id)) continue;
    seen.add(node.id);
    unique.push(node);
  }
  const mapped = edges.map((item) => ({
    ...item,
    source: mapId(item.source, known),
    target: mapId(item.target, known),
  }));
  return { nodes: unique, edges: mapped };
}

function addEdge(edges: DraftEdge[], item: DraftEdge): void {
  if (edges.some((edge) => edge.source === item.source && edge.target === item.target && edge.relation === item.relation)) {
    return;
  }
  edges.push(item);
}

/**
 * Compile a Nexum proposed graph for one package version.
 * `stableNodeId` is the catalog identity. `buildAnalyzeDraft` supplies heading and link structure.
 * Docify relations are retargeted onto those typed ids because Nexum's linker always emits `entity:` placeholders.
 */
export function compileCatalog(
  snapshot: PackageSnapshot & { files?: Record<string, string> },
  graphId = snapshot.graphId ?? "docify",
): CompiledCatalog {
  const slug = snapshot.slug;
  const records = recordsFromSnapshot(snapshot);
  const packageNodeId = catalogNodeId("knowledge-package", slug, slug);
  const known = new Set<string>([packageNodeId]);
  const idFor = (type: string, recordId: string) => {
    const id = catalogNodeId(type, slug, recordId);
    known.add(id);
    return id;
  };
  for (const record of records) idFor(record.type, record.id);

  const items = [
    {
      id: packageNodeId,
      inputType: "structured" as const,
      objectType: "knowledge-package",
      title: snapshot.product || snapshot.name,
      data: {
        id: slug,
        title: snapshot.product || snapshot.name,
        name: snapshot.name,
        version: snapshot.version,
      },
    },
    ...records.map((record) => {
      const related = [
        ...(record.guideIds ?? []).map((id) => catalogNodeId("guide", slug, id)),
        ...(record.conceptIds ?? []).map((id) => catalogNodeId("concept", slug, id)),
      ];
      return {
        id: catalogNodeId(record.type, slug, record.id),
        inputType: "structured" as const,
        objectType: record.type,
        title: record.title,
        data: {
          id: record.id,
          title: record.title,
          summary: record.summary,
          parentId: packageNodeId,
          ...(related.length ? { relatedTo: related } : {}),
        },
      };
    }),
  ];

  const markdown = Object.entries(snapshot.files ?? {})
    .filter(([path, body]) => path.endsWith(".md") && body.trim())
    .map(([path, content]) => ({
      id: catalogNodeId("document", slug, path),
      inputType: "content" as const,
      objectType: "document",
      title: path,
      content,
    }));

  const structured = buildAnalyzeDraft({ items }, { serviceId: "docifier" });
  const content = markdown.length
    ? buildAnalyzeDraft({ items: markdown }, { serviceId: "docifier" })
    : undefined;
  const retargeted = retarget(structured.proposedGraph.nodes, structured.proposedGraph.edges, known);
  const nodes = new Map<string, DraftNode>(retargeted.nodes.map((node) => [node.id, node]));
  const edges = [...retargeted.edges];

  if (!nodes.has(packageNodeId)) {
    nodes.set(packageNodeId, {
      id: packageNodeId,
      type: "knowledge-package",
      label: snapshot.product || snapshot.name,
      sourceItemIds: [slug],
      confidence: "EXTRACTED",
      properties: { name: snapshot.name, version: snapshot.version, graphId },
    });
  }
  for (const record of records) {
    const id = catalogNodeId(record.type, slug, record.id);
    if (!nodes.has(id)) {
      nodes.set(id, {
        id,
        type: record.type,
        label: record.title,
        sourceItemIds: [record.id],
        confidence: "EXTRACTED",
        properties: { recordId: record.id, graphId },
      });
    }
    addEdge(edges, edge(packageNodeId, id, "contains", record.id));
    for (const guideId of record.guideIds ?? []) {
      addEdge(edges, edge(id, catalogNodeId("guide", slug, guideId), "related_to", record.id));
    }
    for (const conceptId of record.conceptIds ?? []) {
      addEdge(edges, edge(id, catalogNodeId("concept", slug, conceptId), "related_to", record.id));
    }
  }
  for (const graphEdge of snapshot.graph?.edges ?? []) {
    const from = snapshot.graph?.nodes.find((node) => node.id === graphEdge.from);
    const to = snapshot.graph?.nodes.find((node) => node.id === graphEdge.to);
    if (!from || !to) continue;
    addEdge(
      edges,
      edge(
        catalogNodeId(from.type, slug, from.id),
        catalogNodeId(to.type, slug, to.id),
        graphEdge.type || "related",
        graphEdge.id,
      ),
    );
  }
  if (content) {
    for (const node of content.proposedGraph.nodes) {
      if (!nodes.has(node.id)) nodes.set(node.id, node);
    }
    for (const item of content.proposedGraph.edges) {
      if (nodes.has(item.source) && nodes.has(item.target)) addEdge(edges, item);
    }
  }

  const nodeList = [...nodes.values()];
  const present = new Set(nodeList.map((node) => node.id));
  return {
    graphId,
    objectTypes: DOCIFIER_OBJECT_TYPES.map((type) => ({ ...type, graphId })),
    nodes: nodeList,
    edges: edges.filter((item) => present.has(item.source) && present.has(item.target)),
  };
}
