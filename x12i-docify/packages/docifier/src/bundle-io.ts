import { existsSync, readdirSync, readFileSync } from "node:fs";
import { extname, join, relative } from "node:path";
import type { PushBundleInput } from "./persist.js";

const TEXT_EXTENSIONS = new Set([".md", ".json", ".html", ".css", ".js", ".txt", ".svg", ".mjs"]);

export function readTextTree(root: string): Record<string, string> {
  const files: Record<string, string> = {};
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(path);
        continue;
      }
      if (!TEXT_EXTENSIONS.has(extname(entry.name).toLowerCase())) continue;
      const rel = relative(root, path).replaceAll("\\", "/");
      files[rel] = readFileSync(path, "utf8");
    }
  };
  if (existsSync(root)) walk(root);
  return files;
}

function readJson<T>(path: string): T | undefined {
  if (!existsSync(path)) return undefined;
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

/** Turn a `docify build` bundle directory into a center snapshot plus text files. */
export function bundleFromDirectory(
  outDir: string,
  meta: { slug: string; name: string; product: string; graphId?: string },
): PushBundleInput {
  const manifest = readJson<{ packageVersion?: string; generatedAt?: string }>(
    join(outDir, "agent-manifest.json"),
  );
  const site = readJson<{ packageVersion?: string; updatedAt?: string }>(join(outDir, "site.json"));
  const version = manifest?.packageVersion ?? site?.packageVersion ?? "0.0.0";
  return {
    slug: meta.slug,
    name: meta.name,
    version,
    product: meta.product,
    generatedAt: manifest?.generatedAt ?? site?.updatedAt,
    graphId: meta.graphId,
    catalog: readJson(join(outDir, "catalog.json")) ?? { roles: [], families: [], books: [] },
    useCases: readJson(join(outDir, "use-cases.json")) ?? { useCases: [] },
    site: readJson(join(outDir, "site.json")) ?? {
      product: meta.product,
      brand: meta.product,
      brandAccent: "docs",
      siteUrl: "",
      knowledgePackage: meta.name,
    },
    manifest: (readJson(join(outDir, "agent-manifest.json")) ?? {
      version: 1 as const,
      product: meta.product,
      site: "",
      knowledgePackage: meta.name,
      roles: [],
      books: [],
      useCases: [],
    }) as PushBundleInput["manifest"],
    knowledge: readJson(join(outDir, "knowledge.json")),
    search: readJson(join(outDir, "SEARCH.json")),
    graph: readJson(join(outDir, "GRAPH.json")),
    files: readTextTree(outDir),
  };
}
