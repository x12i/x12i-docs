import { readdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, basename } from "node:path";
import { parse as parseYaml } from "yaml";
import {
  CatalogSchema,
  SequencesFileSchema,
  SiteConfigSchema,
  SitePageSchema,
  UseCasesFileSchema,
  type Catalog,
  type SequencesFile,
  type SiteConfig,
  type SitePage,
  type UseCasesFile,
} from "./schema.js";

export function loadJsonFile<T>(path: string, parse: (data: unknown) => T): T {
  const raw = JSON.parse(readFileSync(path, "utf8")) as unknown;
  return parse(raw);
}

export function loadCatalog(path: string): Catalog {
  return loadJsonFile(path, (d) => CatalogSchema.parse(d));
}

export function loadUseCases(path: string): UseCasesFile {
  return loadJsonFile(path, (d) => UseCasesFileSchema.parse(d));
}

export function loadSiteConfig(path: string): SiteConfig {
  return loadJsonFile(path, (d) => SiteConfigSchema.parse(d));
}

export function loadSequences(path: string): SequencesFile {
  return loadJsonFile(path, (d) => SequencesFileSchema.parse(d));
}

export function bookPath(
  contentRoot: string,
  bookDir: string,
  audience: string,
): string {
  return `${contentRoot.replace(/\/$/, "")}/${bookDir}/${audience}/BOOK.md`;
}

/** Split YAML front-matter from a markdown file. */
export function splitFrontMatter(raw: string): {
  data: Record<string, unknown>;
  body: string;
} {
  // Normalize CRLF/CR before fence slicing — otherwise `indexOf("\n---")` can
  // leave a trailing `\r` on the last YAML scalar (e.g. `primary\r` on Windows).
  const text = raw
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");
  if (!text.startsWith("---\n")) {
    return { data: {}, body: text };
  }
  const end = text.indexOf("\n---", 3);
  if (end < 0) return { data: {}, body: text };
  const yamlBlock = text.slice(4, end);
  const body = text.slice(end + 4).replace(/^\n/, "");
  const data = (parseYaml(yamlBlock) ?? {}) as Record<string, unknown>;
  return { data, body };
}

export type LoadedSitePage = {
  page: SitePage;
  body: string;
  sourcePath: string;
};

export function parseSitePageMarkdown(
  raw: string,
  sourcePath = "<memory>",
): LoadedSitePage {
  const { data, body } = splitFrontMatter(raw);
  if (!data || Object.keys(data).length === 0) {
    throw new Error(`Site page missing YAML front-matter: ${sourcePath}`);
  }
  const page = SitePageSchema.parse(data);
  return { page, body, sourcePath };
}

export function loadSitePageFile(path: string): LoadedSitePage {
  return parseSitePageMarkdown(readFileSync(path, "utf8"), path);
}

/**
 * Load all markdown site pages from a directory (non-recursive).
 * Optionally also collect per-book site-pages/landing.md under contentRoot.
 */
export function loadSitePages(
  sitePagesDir: string,
  opts?: { contentRoot?: string; catalog?: Catalog },
): LoadedSitePage[] {
  const pages: LoadedSitePage[] = [];

  if (existsSync(sitePagesDir) && statSync(sitePagesDir).isDirectory()) {
    for (const name of readdirSync(sitePagesDir).sort()) {
      if (!name.endsWith(".md")) continue;
      if (name.includes("template")) continue;
      pages.push(loadSitePageFile(join(sitePagesDir, name)));
    }
  }

  const contentRoot = opts?.contentRoot;
  if (contentRoot && existsSync(contentRoot)) {
    for (const name of readdirSync(contentRoot).sort()) {
      if (!/^\d{2}-/.test(name)) continue;
      const landing = join(contentRoot, name, "site-pages", "landing.md");
      if (!existsSync(landing)) continue;
      pages.push(loadSitePageFile(landing));
    }
  }

  const seenRoutes = new Map<string, string>();
  for (const p of pages) {
    const prev = seenRoutes.get(p.page.route);
    if (prev) {
      throw new Error(
        `Duplicate site page route ${p.page.route}: ${prev} and ${p.sourcePath}`,
      );
    }
    seenRoutes.set(p.page.route, p.sourcePath);

    if (p.page.page === "book-landing" && !p.page.bookId) {
      throw new Error(`book-landing missing bookId: ${p.sourcePath}`);
    }

    if (opts?.catalog) {
      const bookIds = new Set(opts.catalog.books.map((b) => b.id));
      const checkIds = [
        ...(p.page.featured ?? []),
        ...(p.page.prerequisites ?? []),
        ...(p.page.related ?? []),
        ...p.page.sections.flatMap((s) =>
          s.type === "featured"
            ? s.bookIds
            : s.type === "tutorials"
              ? [s.bookId]
              : [],
        ),
        ...(p.page.bookId ? [p.page.bookId] : []),
      ];
      for (const id of checkIds) {
        if (!bookIds.has(id)) {
          throw new Error(
            `Unknown book id "${id}" in ${p.sourcePath} (not in catalog)`,
          );
        }
      }
    }
  }

  return pages;
}

export function sitePagesDirName(filePath: string): string {
  return basename(filePath);
}
