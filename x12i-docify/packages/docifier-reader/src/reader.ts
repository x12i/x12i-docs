import { createDocifySdk, type EbooksSdk } from "@x12i/docify-sdk";
import type { GraphEdge } from "@x12i/hybrid-graph";
import { homedir } from "node:os";
import { COLLECTIONS } from "./collections.js";
import {
  compareVersions,
  findProjectInstall,
  globalInstallPath,
  readInstallFile,
  resolveInstalled,
  type InstalledPackage,
  type PublishedPackage,
} from "./installs.js";
import { openCenter, type CenterSession, type OpenCenterOptions } from "./open-center.js";
import {
  bundleFromSnapshot,
  fileText,
  snapshotFromStored,
  type PackageSnapshot,
  type PackageSummary,
} from "./snapshot.js";

export type ReaderScope = "project" | "global" | "all";

export type ReaderOptions = OpenCenterOptions & {
  scope?: ReaderScope;
  cwd?: string;
  homeDir?: string;
};

export type SearchHit = {
  id: string;
  type: string;
  title: string;
  summary: string;
  aliases?: string[];
  audiences?: string[];
  tags?: string[];
  goals?: string[];
  path: string;
  package: string;
  slug: string;
  version: string;
};

export type CatalogNeighbor = {
  id: string;
  label: string;
  recordType?: string;
  recordId?: string;
  package?: string;
  relation?: string;
};

export type CatalogPath = {
  found: boolean;
  nodes: CatalogNeighbor[];
};

type PackageRow = PackageSummary & { snapshot?: unknown };

type FileRow = {
  id: string;
  packageSlug: string;
  version: string;
  path: string;
  content?: unknown;
};

export type DocifierReader = {
  scope: ReaderScope;
  session: CenterSession;
  packages(): Promise<PackageSummary[]>;
  use(nameOrSlug: string): Promise<EbooksSdk>;
  search(query: string): Promise<SearchHit[]>;
  listRecords(nameOrSlug: string, type?: string): Promise<Array<{ type: string; id: string; title: string }>>;
  getMarkdown(nameOrSlug: string, kind: string, id: string): Promise<string | undefined>;
  neighbors(nodeId: string): Promise<CatalogNeighbor[]>;
  path(fromId: string, toId: string): Promise<CatalogPath>;
  close(): Promise<void>;
};

const RECORD_KEYS: Array<[string, string]> = [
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

function asSummary(row: PackageRow): PackageSummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    version: row.version,
    product: row.product,
    generatedAt: row.generatedAt,
  };
}

function publishedOf(rows: PackageSummary[]): PublishedPackage[] {
  return rows.map((row) => ({ name: row.name, slug: row.slug, version: row.version }));
}

export function createDocifierReader(options: ReaderOptions = {}): Promise<DocifierReader> {
  return openReader(options);
}

async function openReader(options: ReaderOptions): Promise<DocifierReader> {
  const session = options.session ?? (await openCenter(options));
  const owns = !options.session;
  const scope = options.scope ?? "all";
  const cwd = options.cwd ?? process.cwd();
  const home = options.homeDir ?? homedir();
  const sdkCache = new Map<string, EbooksSdk>();
  const snapshotCache = new Map<string, PackageSnapshot>();

  const packagesCollection = () =>
    session.store.collection<PackageRow, "snapshot">(COLLECTIONS.packages, {
      heavyProperties: ["snapshot"],
    });
  const filesCollection = () =>
    session.store.collection<FileRow, "content">(COLLECTIONS.files, {
      heavyProperties: ["content"],
    });

  async function listAll(): Promise<PackageSummary[]> {
    const rows = await packagesCollection().find().execute();
    return rows.map(asSummary);
  }

  function pins(): { project: InstalledPackage[]; global: InstalledPackage[] } {
    const projectPath = findProjectInstall(cwd);
    return {
      project: projectPath ? readInstallFile(projectPath).packages : [],
      global: readInstallFile(globalInstallPath(home)).packages,
    };
  }

  async function selected(): Promise<PackageSummary[]> {
    const all = await listAll();
    if (scope === "all") {
      const bySlug = new Map<string, PackageSummary>();
      for (const row of all) {
        const current = bySlug.get(row.slug);
        if (!current || compareVersions(row.version, current.version) > 0) bySlug.set(row.slug, row);
      }
      return [...bySlug.values()];
    }
    const installed = scope === "project" ? pins().project : pins().global;
    const chosen: PackageSummary[] = [];
    for (const entry of installed) {
      const resolved = resolveInstalled(entry.slug ?? entry.name, {
        project: scope === "project" ? [entry] : [],
        global: scope === "global" ? [entry] : [],
        published: publishedOf(all),
      });
      const row = all.find(
        (item) =>
          item.slug === resolved?.slug &&
          item.version === resolved?.version &&
          (item.name === entry.name || item.slug === entry.slug || item.name === resolved?.name),
      );
      if (row) chosen.push(row);
    }
    return chosen;
  }

  async function loadSnapshot(row: PackageSummary): Promise<PackageSnapshot> {
    const cached = snapshotCache.get(row.id);
    if (cached) return cached;
    const stored = await packagesCollection().findOne({ id: row.id }).withContent(["snapshot"]);
    if (!stored) throw new Error(`Package ${row.name}@${row.version} is not in the center.`);
    const snapshot = snapshotFromStored({ ...asSummary(stored), snapshot: stored.snapshot });
    snapshotCache.set(row.id, snapshot);
    return snapshot;
  }

  async function loadSdk(row: PackageSummary): Promise<EbooksSdk> {
    const cached = sdkCache.get(row.id);
    if (cached) return cached;
    const snapshot = await loadSnapshot(row);
    const fileRows = await filesCollection()
      .find({ packageSlug: row.slug, version: row.version })
      .withContent(["content"]);
    const files: Record<string, string> = {};
    for (const file of fileRows) files[file.path] = fileText(file.content);
    const sdk = createDocifySdk(bundleFromSnapshot(snapshot, files));
    sdkCache.set(row.id, sdk);
    return sdk;
  }

  async function resolveRow(nameOrSlug: string): Promise<PackageSummary> {
    const all = await listAll();
    const { project, global } = pins();
    const resolved = resolveInstalled(nameOrSlug, {
      project,
      global,
      published: publishedOf(all),
    });
    if (!resolved) {
      throw new Error(`No center package matches "${nameOrSlug}".`);
    }
    const row = all.find((item) => item.slug === resolved.slug && item.version === resolved.version)
      ?? all.find((item) => item.name === resolved.name && item.version === resolved.version);
    if (!row) throw new Error(`No center package matches "${nameOrSlug}".`);
    return row;
  }

  return {
    scope,
    session,
    packages: selected,
    async use(nameOrSlug) {
      return loadSdk(await resolveRow(nameOrSlug));
    },
    async search(query) {
      const q = query.trim().toLowerCase();
      const hits: SearchHit[] = [];
      for (const row of await selected()) {
        const snapshot = await loadSnapshot(row);
        const records = snapshot.search?.records ?? [];
        for (const record of records) {
          const blob = `${record.id} ${record.title} ${record.summary} ${(record.tags ?? []).join(" ")} ${(record.aliases ?? []).join(" ")}`.toLowerCase();
          if (!q || blob.includes(q)) {
            hits.push({ ...record, package: row.name, slug: row.slug, version: row.version });
          }
        }
      }
      return hits;
    },
    async listRecords(nameOrSlug, type) {
      const snapshot = await loadSnapshot(await resolveRow(nameOrSlug));
      const knowledge = snapshot.knowledge ?? {};
      const records: Array<{ type: string; id: string; title: string }> = [];
      for (const [key, kind] of RECORD_KEYS) {
        if (type && type !== kind) continue;
        const list = (knowledge as Record<string, Array<{ id?: string; title?: string; term?: string }>>)[key] ?? [];
        for (const item of list) {
          if (!item?.id && !item?.term) continue;
          records.push({
            type: kind,
            id: String(item.id ?? item.term),
            title: String(item.title ?? item.term ?? item.id),
          });
        }
      }
      return records;
    },
    async getMarkdown(nameOrSlug, kind, id) {
      const sdk = await loadSdk(await resolveRow(nameOrSlug));
      if (kind === "concept") return sdk.getConcept(id)?.markdown;
      if (kind === "guide") return sdk.getGuide(id)?.markdown;
      if (kind === "scenario") return sdk.getScenario(id)?.markdown;
      if (kind === "decision") return sdk.getDecision(id)?.markdown;
      if (kind === "glossary") return sdk.getGlossaryTerm(id)?.markdown;
      if (kind === "tutorial") return sdk.getTutorial(id)?.markdown;
      if (kind === "example") return sdk.getExample(id)?.markdown;
      if (kind === "use-case") return sdk.getUseCaseMarkdown(id);
      if (kind === "book") return sdk.getBookMarkdown(id, "developers");
      return undefined;
    },
    async neighbors(nodeId) {
      const outgoing = await session.graph.getOutgoingEdges(nodeId);
      const incoming = await session.graph.getIncomingEdges(nodeId);
      const seen = new Set<string>();
      const neighbors: CatalogNeighbor[] = [];
      const add = async (edge: GraphEdge, otherId: string) => {
        if (otherId === nodeId || seen.has(otherId)) return;
        seen.add(otherId);
        const node = await session.graph.getNode(otherId);
        neighbors.push(toNeighbor(node, otherId, edge.relationType));
      };
      for (const edge of outgoing) await add(edge, edge.targetId);
      for (const edge of incoming) await add(edge, edge.sourceId);
      return neighbors;
    },
    async path(fromId, toId) {
      const edges = await session.graph.edges.find().execute();
      const adjacent = new Map<string, Array<{ id: string; relation?: string }>>();
      const link = (from: string, to: string, relation?: string) => {
        const list = adjacent.get(from) ?? [];
        list.push({ id: to, relation });
        adjacent.set(from, list);
      };
      for (const edge of edges) {
        link(edge.sourceId, edge.targetId, edge.relationType);
        link(edge.targetId, edge.sourceId, edge.relationType);
      }
      const previous = new Map<string, { id: string; relation?: string }>();
      const queue = [fromId];
      const seen = new Set<string>([fromId]);
      while (queue.length) {
        const current = queue.shift()!;
        if (current === toId) break;
        for (const next of adjacent.get(current) ?? []) {
          if (seen.has(next.id)) continue;
          seen.add(next.id);
          previous.set(next.id, { id: current, relation: next.relation });
          queue.push(next.id);
        }
      }
      if (fromId !== toId && !previous.has(toId)) return { found: false, nodes: [] };
      const chain: string[] = [toId];
      if (fromId !== toId) {
        let cursor = toId;
        while (cursor !== fromId) {
          const prev = previous.get(cursor);
          if (!prev) return { found: false, nodes: [] };
          chain.push(prev.id);
          cursor = prev.id;
        }
        chain.reverse();
      }
      const nodes: CatalogNeighbor[] = [];
      for (const id of chain) {
        const node = await session.graph.getNode(id);
        nodes.push(toNeighbor(node, id));
      }
      return { found: true, nodes };
    },
    async close() {
      if (owns) await session.close();
    },
  };
}

function toNeighbor(node: unknown, id: string, relation?: string): CatalogNeighbor {
  const record = node && typeof node === "object" ? (node as Record<string, unknown>) : {};
  return {
    id,
    label: typeof record.label === "string" ? record.label : id,
    recordType: typeof record.recordType === "string" ? record.recordType : undefined,
    recordId: typeof record.recordId === "string" ? record.recordId : undefined,
    package: typeof record.package === "string" ? record.package : undefined,
    ...(relation ? { relation } : {}),
  };
}
