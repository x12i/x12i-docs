import type { CenterSession, PackageSnapshot } from "@x12i/docifier-reader";
import { COLLECTIONS, fileId, packageId, snapshotJson } from "@x12i/docifier-reader";
import type { DraftEdge, DraftNode } from "@x12i/nexum";
import { compileCatalog, type CompiledCatalog } from "./catalog.js";
import type { ObjectTypeDefinition } from "@x12i/nexum";

export type PushBundleInput = Omit<PackageSnapshot, "id"> & {
  id?: string;
  files: Record<string, string>;
};

export type PushResult = {
  id: string;
  slug: string;
  name: string;
  version: string;
  files: number;
  nodes: number;
  edges: number;
};

type PackageRow = {
  id: string;
  slug: string;
  name: string;
  version: string;
  product: string;
  generatedAt?: string;
  snapshot: string;
};

type FileRow = {
  id: string;
  packageSlug: string;
  version: string;
  path: string;
  content: string;
};

function recordIdOf(node: DraftNode, slug: string): string {
  const prefix = `${node.type}:${slug}:`;
  if (node.id.startsWith(prefix)) return node.id.slice(prefix.length);
  if (node.type === "knowledge-package") return slug;
  return node.id;
}

async function replaceObjectTypes(session: CenterSession, types: ObjectTypeDefinition[]): Promise<void> {
  const collection = session.store.collection<ObjectTypeDefinition & { id: string }>(COLLECTIONS.objectTypes);
  for (const type of types) {
    await collection.delete({ id: type.id });
    await collection.insert({ ...type, id: type.id });
  }
}

async function replaceGraph(
  session: CenterSession,
  snapshot: PackageSnapshot,
  catalog: CompiledCatalog,
): Promise<void> {
  const existing = await session.graph.nodes.find({ package: snapshot.slug }).execute();
  for (const node of existing) await session.graph.deleteNode(node.id);

  for (const node of catalog.nodes) {
    await session.graph.addNode({
      id: node.id,
      label: node.label,
      package: snapshot.slug,
      version: snapshot.version,
      recordType: node.type,
      recordId: recordIdOf(node, snapshot.slug),
      graphId: catalog.graphId,
    });
  }
  const present = new Set(catalog.nodes.map((node) => node.id));
  for (const item of catalog.edges) {
    if (!present.has(item.source) || !present.has(item.target)) continue;
    await session.graph.link(item.source, item.target, item.relation, {
      package: snapshot.slug,
      version: snapshot.version,
      graphId: catalog.graphId,
      extractionMethod: item.extractionMethod,
    });
  }
}

export async function pushBundle(session: CenterSession, input: PushBundleInput): Promise<PushResult> {
  const id = input.id ?? packageId(input.slug, input.version);
  const snapshot: PackageSnapshot = {
    id,
    slug: input.slug,
    name: input.name,
    version: input.version,
    product: input.product,
    generatedAt: input.generatedAt,
    catalog: input.catalog,
    useCases: input.useCases,
    site: input.site,
    manifest: input.manifest,
    knowledge: input.knowledge,
    search: input.search,
    graph: input.graph,
    productSite: input.productSite,
    graphId: input.graphId,
  };
  const catalog = compileCatalog({ ...snapshot, files: input.files }, input.graphId);
  const packages = session.store.collection<PackageRow, "snapshot">(COLLECTIONS.packages, {
    heavyProperties: ["snapshot"],
  });
  const files = session.store.collection<FileRow, "content">(COLLECTIONS.files, {
    heavyProperties: ["content"],
  });

  await files.delete({ packageSlug: input.slug, version: input.version });
  for (const [path, content] of Object.entries(input.files)) {
    await files.insert({
      id: fileId(input.slug, input.version, path),
      packageSlug: input.slug,
      version: input.version,
      path,
      content,
    });
  }

  await packages.delete({ id });
  await packages.insert({
    id,
    slug: input.slug,
    name: input.name,
    version: input.version,
    product: input.product,
    generatedAt: input.generatedAt,
    snapshot: snapshotJson(snapshot),
  });

  await replaceObjectTypes(session, catalog.objectTypes);
  await replaceGraph(session, snapshot, catalog);

  return {
    id,
    slug: input.slug,
    name: input.name,
    version: input.version,
    files: Object.keys(input.files).length,
    nodes: catalog.nodes.length,
    edges: catalog.edges.length,
  };
}

export type { DraftEdge, DraftNode };
