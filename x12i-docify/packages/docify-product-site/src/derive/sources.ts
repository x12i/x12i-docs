/**
 * Load derivation sources with COPY-AUTHORING precedence.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import {
  loadCatalog,
  loadKnowledgeLibrary,
  loadProductSite,
  resolveLibraryRootForProductSite,
  resolveProductSiteRoot,
  splitFrontMatter,
  type CopySource,
  type KnowledgeLibrary,
  type ProductSiteModel,
} from "@x12i/docify-core";

export type SourceExcerpt = {
  source: CopySource;
  text: string;
};

export type DeriveSources = {
  siteRoot: string;
  libraryRoot: string;
  knowledge: KnowledgeLibrary | null;
  books: Array<{
    id: string;
    title: string;
    dir: string;
    chapters: string[];
    intro: string;
  }>;
  readme: string;
  packageJson: {
    name?: string;
    description?: string;
    repository?: unknown;
  } | null;
  siteConfig: Record<string, unknown> | null;
  productSite: ProductSiteModel;
  commandIds: string[];
};

function readOptional(path: string): string {
  if (!existsSync(path)) return "";
  return readFileSync(path, "utf8");
}

function loadBooks(libraryRoot: string): DeriveSources["books"] {
  const catalogPath = join(libraryRoot, "data", "catalog.json");
  if (!existsSync(catalogPath)) return [];
  try {
    let books: Array<{ id: string; title?: string; dir?: string }> = [];
    try {
      const catalog = loadCatalog(catalogPath);
      books = catalog.books ?? [];
    } catch {
      const raw = JSON.parse(readFileSync(catalogPath, "utf8")) as {
        books?: Array<{ id: string; title?: string; dir?: string }>;
      };
      books = raw.books ?? [];
    }
    const out: DeriveSources["books"] = [];
    for (const book of books) {
      const dir = String(book.dir ?? book.id);
      const audiences = ["developers", "builders", "operators"] as const;
      let intro = "";
      const chapters: string[] = [];
      for (const aud of audiences) {
        const bookPath = join(libraryRoot, dir, aud, "BOOK.md");
        if (!existsSync(bookPath)) continue;
        const raw = readFileSync(bookPath, "utf8");
        const { data, body } = splitFrontMatter(raw);
        if (!intro) {
          intro = body.trim().slice(0, 4000);
        }
        const ch = Array.isArray(data.chapters)
          ? (data.chapters as Array<string | { title?: string }>).map((c) =>
              typeof c === "string" ? c : String(c.title ?? ""),
            )
          : [];
        for (const title of ch) {
          if (title && !chapters.includes(title)) chapters.push(title);
        }
        for (const m of body.matchAll(/^##\s+(.+)$/gm)) {
          const t = m[1].trim();
          if (t && !chapters.includes(t)) chapters.push(t);
        }
        break;
      }
      out.push({
        id: String(book.id),
        title: String(book.title ?? book.id),
        dir,
        chapters,
        intro,
      });
    }
    return out;
  } catch {
    return [];
  }
}

export function loadDeriveSources(root: string): DeriveSources {
  const siteRoot = resolveProductSiteRoot(root);
  const libraryRoot = resolveLibraryRootForProductSite(siteRoot);
  const productSite = loadProductSite(siteRoot);

  let knowledge: KnowledgeLibrary | null = null;
  try {
    knowledge = loadKnowledgeLibrary(libraryRoot);
  } catch {
    knowledge = null;
  }

  const readme =
    readOptional(join(libraryRoot, "README.md")) ||
    readOptional(join(siteRoot, "README.md"));

  let packageJson: DeriveSources["packageJson"] = null;
  const pkgPath = join(libraryRoot, "package.json");
  if (existsSync(pkgPath)) {
    try {
      packageJson = JSON.parse(readFileSync(pkgPath, "utf8")) as {
        name?: string;
        description?: string;
        repository?: unknown;
      };
    } catch {
      packageJson = null;
    }
  }

  let siteConfig: Record<string, unknown> | null = null;
  const sitePath = join(libraryRoot, "data", "site.json");
  if (existsSync(sitePath)) {
    try {
      siteConfig = JSON.parse(readFileSync(sitePath, "utf8")) as Record<
        string,
        unknown
      >;
    } catch {
      siteConfig = null;
    }
  }

  return {
    siteRoot,
    libraryRoot,
    knowledge,
    books: loadBooks(libraryRoot),
    readme,
    packageJson,
    siteConfig,
    productSite,
    commandIds: productSite.commands.map((c) => c.command),
  };
}

/** Collect README capability-like bullets (- **Title** — desc or - Title: desc). */
export function readmeCapabilityBullets(
  readme: string,
): Array<{ title: string; summary: string; excerpt: string }> {
  const out: Array<{ title: string; summary: string; excerpt: string }> = [];
  for (const line of readme.split("\n")) {
    const m = line.match(
      /^\s*[-*]\s+(?:\*\*)?([^—*:\n]+?)(?:\*\*)?\s*[—\-:]\s*(.+)$/,
    );
    if (!m) continue;
    const title = m[1].trim();
    const summary = m[2].trim();
    if (title.length < 3 || summary.length < 8) continue;
    out.push({ title, summary, excerpt: line.trim() });
  }
  return out;
}

/** First N non-empty paragraphs from text. */
export function paragraphs(text: string, max = 6): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length > 20)
    .slice(0, max);
}

export function listConceptBodies(
  knowledge: KnowledgeLibrary | null,
): Array<{ id: string; title: string; summary: string; body: string; tags: string[] }> {
  if (!knowledge) return [];
  return (knowledge.concepts ?? []).map((c) => ({
    id: String(c.id),
    title: String(c.title ?? c.id),
    summary: String(c.summary ?? ""),
    body: String(
      (c as { problem?: string }).problem ??
        (c as { why?: string }).why ??
        c.summary ??
        "",
    ),
    tags: Array.isArray(c.tags) ? c.tags.map(String) : [],
  }));
}

/** Scan library for FAQ-like markdown under faq/ or troubleshooting chapters. */
export function loadFaqCandidates(
  libraryRoot: string,
): Array<{ q: string; a: string; ref: string }> {
  const out: Array<{ q: string; a: string; ref: string }> = [];
  const faqDir = join(libraryRoot, "faq");
  if (existsSync(faqDir) && statSync(faqDir).isDirectory()) {
    for (const name of readdirSync(faqDir).filter((n) => n.endsWith(".md"))) {
      const raw = readFileSync(join(faqDir, name), "utf8");
      const { data, body } = splitFrontMatter(raw);
      if (Array.isArray(data.items)) {
        for (const item of data.items as Array<{ q?: string; a?: string }>) {
          if (item.q && item.a) {
            out.push({
              q: String(item.q),
              a: String(item.a),
              ref: `faq/${basename(name, ".md")}`,
            });
          }
        }
      } else if (data.title && body.trim()) {
        out.push({
          q: String(data.title),
          a: paragraphs(body, 1)[0] ?? body.slice(0, 280),
          ref: `faq/${basename(name, ".md")}`,
        });
      }
    }
  }
  return out;
}
