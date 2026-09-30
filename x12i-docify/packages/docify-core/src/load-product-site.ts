/**
 * Load product mini-site content from a product-site root directory.
 * Layout: data/product-site.json + content/{pages,features,stories,values,faq,guides,commands}/*.md
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { loadJsonFile, splitFrontMatter } from "./load.js";
import {
  ProductCommandSchema,
  ProductFaqGroupSchema,
  ProductFeatureSchema,
  ProductGuideSchema,
  ProductSiteConfigSchema,
  ProductSiteModelSchema,
  ProductSitePageSchema,
  ProductStorySchema,
  ProductValueSchema,
  type ProductSiteConfig,
  type ProductSiteModel,
} from "./product-site-schema.js";

/** Content MD files only — skip templates, version backups, and derive sidecars. */
export function isProductSiteContentMd(name: string): boolean {
  if (!name.endsWith(".md")) return false;
  if (name.includes("template")) return false;
  if (name.endsWith(".derived.md")) return false;
  return true;
}

function listMd(dir: string): string[] {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  return readdirSync(dir)
    .filter((n) => isProductSiteContentMd(n))
    .sort();
}

function loadMdRecords<T>(
  dir: string,
  parse: (data: Record<string, unknown>, body: string, filePath: string) => T,
): T[] {
  const out: T[] = [];
  for (const name of listMd(dir)) {
    const filePath = join(dir, name);
    const raw = readFileSync(filePath, "utf8");
    const { data, body } = splitFrontMatter(raw);
    const id = String(data.id ?? name.replace(/\.md$/, ""));
    out.push(parse({ ...data, id }, body, filePath));
  }
  return out;
}

function includeDrafts(): boolean {
  return process.env.DOCIFY_PRODUCT_SITE_DRAFTS === "1";
}

function published<T extends { status?: string }>(items: T[]): T[] {
  if (includeDrafts()) return items;
  return items.filter((i) => (i.status ?? "published") !== "draft");
}

/**
 * Resolve product-site content root. Accepts either:
 * - a library root containing product-site/
 * - a product-site directory itself (has data/product-site.json)
 */
export function resolveProductSiteRoot(root: string): string {
  const direct = join(root, "data", "product-site.json");
  if (existsSync(direct)) return root;
  const nested = join(root, "product-site");
  if (existsSync(join(nested, "data", "product-site.json"))) return nested;
  return root;
}

/**
 * Resolve the Docify library root that owns knowledge/books for derivation.
 * Prefer parent of product-site/ when nested; otherwise the site root itself.
 */
export function resolveLibraryRootForProductSite(siteRoot: string): string {
  const parent = join(siteRoot, "..");
  if (
    existsSync(join(parent, "data", "catalog.json")) ||
    existsSync(join(parent, "data", "site.json")) ||
    existsSync(join(parent, "README.md"))
  ) {
    return parent;
  }
  return siteRoot;
}

export function loadProductSiteConfig(path: string): ProductSiteConfig {
  return loadJsonFile(path, (d) => ProductSiteConfigSchema.parse(d));
}

export type LoadedProductSiteRecordMeta = {
  filePath: string;
  kind: string;
};

export function loadProductSite(root: string): ProductSiteModel {
  const siteRoot = resolveProductSiteRoot(root);
  const configPath = join(siteRoot, "data", "product-site.json");
  if (!existsSync(configPath)) {
    throw new Error(`product-site config missing: ${configPath}`);
  }
  const config = loadProductSiteConfig(configPath);
  const content = join(siteRoot, "content");

  const pages = published(
    loadMdRecords(join(content, "pages"), (data, body) =>
      ProductSitePageSchema.parse({
        ...data,
        sections: Array.isArray(data.sections) ? data.sections : [],
        body: body.trim() || undefined,
      }),
    ),
  );

  const features = published(
    loadMdRecords(join(content, "features"), (data, body) =>
      ProductFeatureSchema.parse({ ...data, body: body.trim() || undefined }),
    ),
  );

  const stories = published(
    loadMdRecords(join(content, "stories"), (data, body) =>
      ProductStorySchema.parse({ ...data, body: body.trim() || undefined }),
    ),
  );

  const values = published(
    loadMdRecords(join(content, "values"), (data, body) =>
      ProductValueSchema.parse({ ...data, body: body.trim() || undefined }),
    ),
  );

  const faq = published(
    loadMdRecords(join(content, "faq"), (data) =>
      ProductFaqGroupSchema.parse({
        ...data,
        items: Array.isArray(data.items) ? data.items : [],
      }),
    ),
  );

  const guides = published(
    loadMdRecords(join(content, "guides"), (data, body) =>
      ProductGuideSchema.parse({ ...data, body: body.trim() || undefined }),
    ),
  );

  const commands = published(
    loadMdRecords(join(content, "commands"), (data, body) =>
      ProductCommandSchema.parse({ ...data, body: body.trim() || undefined }),
    ),
  );

  return ProductSiteModelSchema.parse({
    config,
    pages,
    features,
    stories,
    values,
    faq,
    guides,
    commands,
  });
}

/** Enumerate content files with kind + path (includes drafts; skips .versions). */
export function listProductSiteContentFiles(
  root: string,
): Array<{ kind: string; id: string; filePath: string }> {
  const siteRoot = resolveProductSiteRoot(root);
  const content = join(siteRoot, "content");
  const kinds = [
    "pages",
    "features",
    "stories",
    "values",
    "faq",
    "guides",
    "commands",
  ] as const;
  const out: Array<{ kind: string; id: string; filePath: string }> = [];
  for (const kind of kinds) {
    const dir = join(content, kind);
    for (const name of listMd(dir)) {
      const filePath = join(dir, name);
      const raw = readFileSync(filePath, "utf8");
      const { data } = splitFrontMatter(raw);
      const id = String(data.id ?? name.replace(/\.md$/, ""));
      out.push({ kind, id, filePath });
    }
  }
  return out;
}
