import type { EbooksBundle } from "@x12i/docify-sdk";
import { parseJson, textOf } from "./text.js";

export type PackageSummary = {
  id: string;
  slug: string;
  name: string;
  version: string;
  product: string;
  generatedAt?: string;
};

export type PackageSnapshot = PackageSummary & {
  catalog: EbooksBundle["catalog"];
  useCases: EbooksBundle["useCases"];
  site: EbooksBundle["site"];
  manifest: EbooksBundle["manifest"];
  knowledge?: EbooksBundle["knowledge"];
  search?: EbooksBundle["search"];
  graph?: EbooksBundle["graph"];
  productSite?: EbooksBundle["productSite"];
  graphId?: string;
};

type StoredSnapshot = Omit<PackageSnapshot, keyof PackageSummary | "id">;

export function fileId(slug: string, version: string, path: string): string {
  return `${slug}@${version}__${encodeURIComponent(path)}`;
}

export function packageId(slug: string, version: string): string {
  return `${slug}@${version}`;
}

export function snapshotJson(snapshot: PackageSnapshot): string {
  const body: StoredSnapshot = {
    catalog: snapshot.catalog,
    useCases: snapshot.useCases,
    site: snapshot.site,
    manifest: snapshot.manifest,
    knowledge: snapshot.knowledge,
    search: snapshot.search,
    graph: snapshot.graph,
    productSite: snapshot.productSite,
    graphId: snapshot.graphId,
  };
  return JSON.stringify(body);
}

export function snapshotFromStored(
  row: PackageSummary & { snapshot?: unknown },
): PackageSnapshot {
  const stored = parseJson<Partial<StoredSnapshot>>(row.snapshot, {});
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    version: row.version,
    product: row.product,
    generatedAt: row.generatedAt,
    catalog: stored.catalog ?? { roles: [], families: [], books: [] },
    useCases: stored.useCases ?? { useCases: [] },
    site: stored.site ?? {
      product: row.product,
      brand: row.product,
      brandAccent: "docs",
      siteUrl: "",
      knowledgePackage: row.name,
    },
    manifest: (stored.manifest ?? {
      version: 1,
      product: row.product,
      site: "",
      knowledgePackage: row.name,
      roles: [],
      books: [],
      useCases: [],
    }) as PackageSnapshot["manifest"],
    knowledge: stored.knowledge,
    search: stored.search,
    graph: stored.graph,
    productSite: stored.productSite,
    graphId: stored.graphId,
  };
}

export function bundleFromSnapshot(
  snapshot: PackageSnapshot,
  files: Record<string, string>,
): EbooksBundle {
  return {
    catalog: snapshot.catalog,
    useCases: snapshot.useCases,
    site: snapshot.site,
    manifest: snapshot.manifest,
    files,
    knowledge: snapshot.knowledge,
    search: snapshot.search,
    graph: snapshot.graph,
    productSite: snapshot.productSite,
  };
}

export function fileText(value: unknown): string {
  return textOf(value);
}
