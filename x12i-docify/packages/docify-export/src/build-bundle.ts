import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  copyFileSync,
  existsSync,
  cpSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import {
  AgentManifestSchema,
  bookPath,
  loadKnowledgeLibrary,
  loadSitePages,
  validateDocifyLibrary,
  type AgentManifest,
  type Audience,
  type Catalog,
  type KnowledgeLibrary,
  type LoadedSitePage,
  type PagesManifest,
  type SequencesFile,
  type SiteConfig,
  type UseCase,
  type UseCasesFile,
} from "@x12i/docify-core";
import {
  chapterIndex,
  renderBookHtml,
  renderBookLandingHtml,
  renderSitePageHtml,
  spliceChapters,
  writeKnowledgeSitePages,
} from "@x12i/docify-render";
import { emitOpenKnowledge } from "./emit-knowledge.js";
import { renderPlantUmlAssetsOrStub } from "./plantuml.js";
import {
  resolveDocsStamp,
  stampSiteConfig,
  type DocsStamp,
} from "./docs-stamp.js";

export type BuildBundleOptions = {
  contentRoot: string;
  outDir: string;
  catalog: Catalog;
  useCases: UseCasesFile;
  site: SiteConfig;
  /** Journey sequences (steps → book chapters); emitted as sequences.json. */
  sequences?: SequencesFile;
  /** Preloaded knowledge library; defaults to loadKnowledgeLibrary(contentRoot). */
  knowledge?: KnowledgeLibrary;
  /** Directory of product site-pages markdown (with YAML front-matter). */
  sitePagesDir?: string;
  themeBookCss?: string;
  themeSiteCss?: string;
  themeExtrasCss?: string;
  /** Attempt PDF when wkhtmltopdf is on PATH. Default true. */
  tryPdf?: boolean;
  /** Run structural validation before emit. Default true. */
  validate?: boolean;
  /** Override docs stamp (package version / generatedAt / platform). */
  stamp?: Partial<DocsStamp>;
};

function routeToFile(route: string): string {
  const clean = route.replace(/\/+$/, "") || "/";
  if (clean === "/") return "index.html";
  return `${clean.replace(/^\//, "")}.html`;
}

function ensureDir(p: string) {
  mkdirSync(p, { recursive: true });
}

function write(path: string, body: string | Buffer) {
  ensureDir(dirname(path));
  writeFileSync(path, body);
}

export function assembleUseCaseMarkdown(
  uc: UseCase,
  catalog: Catalog,
  contentRoot: string,
): { markdown: string; missing: string[] } {
  const missing: string[] = [];
  const lines: string[] = [];
  lines.push(`# ${uc.title}`);
  lines.push("");
  lines.push(`> **Use case id:** \`${uc.id}\``);
  lines.push(`> **Goal:** ${uc.goal}`);
  lines.push(`> **Audiences:** ${uc.audiences.join(", ")}`);
  if (uc.tags.length) lines.push(`> **Tags:** ${uc.tags.join(", ")}`);
  lines.push("");
  lines.push("## Reading path");
  lines.push("");
  for (const step of uc.path) {
    const book = catalog.books.find((b) => b.id === step.bookId);
    const title = book?.title ?? step.bookId;
    lines.push(
      `1. **${title}** (${step.audience}) → chapters: ${step.chapters.map((c) => `\`${c}\``).join(", ")}`,
    );
  }
  lines.push("");

  for (const step of uc.path) {
    const book = catalog.books.find((b) => b.id === step.bookId);
    const mdPath = bookPath(contentRoot, book?.dir ?? step.bookId, step.audience);
    if (!existsSync(mdPath)) {
      missing.push(`${step.bookId}/${step.audience}/BOOK.md`);
      continue;
    }
    const md = readFileSync(mdPath, "utf8");
    const { found, missing: miss } = spliceChapters(md, step.chapters);
    for (const m of miss) missing.push(`${step.bookId}/${step.audience}#${m}`);
    for (const ch of found) {
      lines.push(`## From: ${book?.title ?? step.bookId} — ${ch.title}`);
      lines.push("");
      lines.push(ch.markdown.trim());
      lines.push("");
    }
  }

  if (uc.alsoSee.length) {
    lines.push("## Also see");
    lines.push("");
    for (const id of uc.alsoSee) {
      const book = catalog.books.find((b) => b.id === id);
      lines.push(`- **${book?.title ?? id}** (\`${id}\`) — ${book?.blurb ?? ""}`);
    }
    lines.push("");
  }

  lines.push("---");
  lines.push("");
  lines.push(
    "_Generated use-case pack for agents and humans. See `agent-manifest.json` for discovery._",
  );
  lines.push("");

  return { markdown: lines.join("\n"), missing };
}

export type LibraryAudienceScope = Audience | "all";

/**
 * Concatenate every book (catalog order) into one Markdown file.
 * When `audience` is `"all"`, include every audience edition for each book.
 */
export function assembleLibraryMarkdown(
  catalog: Catalog,
  contentRoot: string,
  audience: LibraryAudienceScope = "all",
  opts?: { product?: string },
): { markdown: string; missing: string[] } {
  const missing: string[] = [];
  const product = opts?.product?.trim() || "Library";
  const scopeLabel = audience === "all" ? "all audiences" : audience;
  const lines: string[] = [];
  lines.push(`# ${product} — complete library (${scopeLabel})`);
  lines.push("");
  lines.push(
    "_Generated whole-library download. See `agent-manifest.json` → `library` for discovery._",
  );
  lines.push("");
  lines.push("## Table of contents");
  lines.push("");

  const entries: {
    book: (typeof catalog.books)[number];
    audience: Audience;
    body: string;
  }[] = [];

  for (const book of catalog.books) {
    const audiences =
      audience === "all"
        ? (book.audiences as Audience[])
        : book.audiences.includes(audience)
          ? [audience]
          : [];
    for (const aud of audiences) {
      const src = bookPath(contentRoot, book.dir, aud);
      if (!existsSync(src)) {
        missing.push(src);
        continue;
      }
      entries.push({ book, audience: aud, body: readFileSync(src, "utf8") });
      lines.push(
        `- **${book.title}** (\`${book.id}\`, ${aud})`,
      );
    }
  }

  lines.push("");

  for (const entry of entries) {
    lines.push("---");
    lines.push("");
    lines.push(`# ${entry.book.title} — ${entry.audience}`);
    lines.push("");
    lines.push(entry.body.trim());
    lines.push("");
  }

  return { markdown: lines.join("\n"), missing };
}

function tryBuildPdf(htmlPath: string, pdfPath: string): boolean {
  const bin = spawnSync("wkhtmltopdf", ["--quiet", htmlPath, pdfPath], {
    encoding: "utf8",
  });
  return bin.status === 0 && existsSync(pdfPath);
}

export async function buildContentBundle(
  opts: BuildBundleOptions,
): Promise<{ manifest: AgentManifest; missing: string[] }> {
  const out = opts.outDir;
  const missing: string[] = [];
  ensureDir(out);
  ensureDir(join(out, "downloads", "books"));
  ensureDir(join(out, "downloads", "use-cases"));
  ensureDir(join(out, "books"));
  ensureDir(join(out, "assets"));

  const stamp = resolveDocsStamp({
    contentRoot: opts.contentRoot,
    site: opts.site,
    generatedAt: opts.stamp?.generatedAt,
    packageVersion: opts.stamp?.packageVersion,
    platformVersion: opts.stamp?.platformVersion,
  });
  const site = stampSiteConfig(opts.site, stamp);

  if (opts.themeBookCss && existsSync(opts.themeBookCss)) {
    copyFileSync(opts.themeBookCss, join(out, "assets", "book.css"));
  }
  if (opts.themeSiteCss && existsSync(opts.themeSiteCss)) {
    copyFileSync(opts.themeSiteCss, join(out, "assets", "site.css"));
  }
  if (opts.themeExtrasCss && existsSync(opts.themeExtrasCss)) {
    copyFileSync(opts.themeExtrasCss, join(out, "assets", "extras.css"));
  }

  writeFileSync(
    join(out, "catalog.json"),
    JSON.stringify(opts.catalog, null, 2),
  );
  writeFileSync(
    join(out, "use-cases.json"),
    JSON.stringify(opts.useCases, null, 2),
  );
  writeFileSync(join(out, "site.json"), JSON.stringify(site, null, 2));

  const manifestBooks: AgentManifest["books"] = [];
  /** bookId → audience → chapter slugs, for sequence link validation. */
  const chapterSlugs = new Map<string, Map<string, Set<string>>>();

  for (const book of opts.catalog.books) {
    const mdMap: Record<string, string> = {};
    const pdfMap: Record<string, string | null> = {};
    const chMap: Record<string, string> = {};

    for (const audience of book.audiences as Audience[]) {
      const src = bookPath(opts.contentRoot, book.dir, audience);
      if (!existsSync(src)) {
        missing.push(src);
        continue;
      }
      const markdown = readFileSync(src, "utf8");
      const relMd = `downloads/books/${book.id}/${audience}.md`;
      const relCh = `downloads/books/${book.id}/${audience}.chapters.json`;
      const relHtml = `books/${book.id}/${audience}.html`;

      write(join(out, relMd), markdown);
      const chapters = chapterIndex(markdown);
      write(join(out, relCh), JSON.stringify(chapters, null, 2));
      if (!chapterSlugs.has(book.id)) chapterSlugs.set(book.id, new Map());
      chapterSlugs
        .get(book.id)!
        .set(audience, new Set(chapters.map((c) => c.slug)));

      const { html } = await renderBookHtml(markdown, {
        title: `${book.title} — ${audience}`,
        kicker: book.kicker,
        color: book.color,
        cssHref: "../../assets/book.css",
      });
      write(join(out, relHtml), html);

      let pdfRel: string | null = null;
      if (opts.tryPdf !== false) {
        const pdfAbs = join(out, "downloads", "books", book.id, `${audience}.pdf`);
        const ok = tryBuildPdf(join(out, relHtml), pdfAbs);
        if (ok) pdfRel = `downloads/books/${book.id}/${audience}.pdf`;
      }
      pdfMap[audience] = pdfRel;
      mdMap[audience] = relMd;
      chMap[audience] = relCh;
    }

    manifestBooks.push({
      id: book.id,
      audiences: book.audiences,
      md: mdMap,
      pdf: pdfMap,
      chapters: chMap,
    });
  }

  const manifestUseCases: AgentManifest["useCases"] = [];
  for (const uc of opts.useCases.useCases) {
    const { markdown, missing: miss } = assembleUseCaseMarkdown(
      uc,
      opts.catalog,
      opts.contentRoot,
    );
    missing.push(...miss);
    const rel = `downloads/use-cases/${uc.id}.md`;
    write(join(out, rel), markdown);
    manifestUseCases.push({
      id: uc.id,
      title: uc.title,
      md: rel,
      path: uc.path,
    });
  }

  // Whole-library Markdown (+ optional PDF ebook)
  ensureDir(join(out, "downloads", "library"));
  ensureDir(join(out, "books", "library"));
  const libraryByAudience: NonNullable<
    AgentManifest["library"]
  >["byAudience"] = {};
  const audienceScopes = new Set<Audience>();
  for (const book of opts.catalog.books) {
    for (const a of book.audiences as Audience[]) audienceScopes.add(a);
  }

  async function emitLibraryScope(
    scope: LibraryAudienceScope,
  ): Promise<{ md: string; pdf: string | null }> {
    const { markdown, missing: miss } = assembleLibraryMarkdown(
      opts.catalog,
      opts.contentRoot,
      scope,
      { product: opts.site.product },
    );
    missing.push(...miss);
    const fileBase = scope === "all" ? "all" : scope;
    const relMd = `downloads/library/${fileBase}.md`;
    const relHtml = `books/library/${fileBase}.html`;
    write(join(out, relMd), markdown);
    const { html } = await renderBookHtml(markdown, {
      title: `${opts.site.product} — complete library (${scope === "all" ? "all audiences" : scope})`,
      kicker: "LIBRARY",
      color: opts.site.accent || "#16324f",
      cssHref: "../../assets/book.css",
    });
    write(join(out, relHtml), html);
    let pdfRel: string | null = null;
    if (opts.tryPdf !== false) {
      const pdfAbs = join(out, "downloads", "library", `${fileBase}.pdf`);
      const ok = tryBuildPdf(join(out, relHtml), pdfAbs);
      if (ok) pdfRel = `downloads/library/${fileBase}.pdf`;
    }
    return { md: relMd, pdf: pdfRel };
  }

  const libraryAll = await emitLibraryScope("all");
  for (const aud of audienceScopes) {
    libraryByAudience[aud] = await emitLibraryScope(aud);
  }
  const libraryManifest: NonNullable<AgentManifest["library"]> = {
    md: libraryAll.md,
    pdf: libraryAll.pdf,
    byAudience: libraryByAudience,
  };

  // Journey sequences: validate every link against real books + chapter slugs.
  if (opts.sequences) {
    for (const seq of opts.sequences.sequences) {
      for (const step of seq.steps) {
        for (const link of step.links) {
          const book = opts.catalog.books.find((b) => b.id === link.bookId);
          if (!book) {
            missing.push(`sequence ${seq.id}/${step.id}: unknown book ${link.bookId}`);
            continue;
          }
          if (!book.audiences.includes(link.audience)) {
            missing.push(
              `sequence ${seq.id}/${step.id}: ${link.bookId} has no ${link.audience} edition`,
            );
            continue;
          }
          const slugs = chapterSlugs.get(link.bookId)?.get(link.audience);
          for (const ch of link.chapters) {
            if (slugs && !slugs.has(ch)) {
              missing.push(
                `sequence ${seq.id}/${step.id}: ${link.bookId}/${link.audience}#${ch}`,
              );
            }
          }
        }
      }
    }
    writeFileSync(
      join(out, "sequences.json"),
      JSON.stringify(opts.sequences, null, 2),
    );
  }

  if (missing.length) {
    const err = new Error(
      `Ebook bundle has missing chapter/book refs:\n${missing.map((m) => `  - ${m}`).join("\n")}`,
    );
    (err as Error & { missing: string[] }).missing = missing;
    throw err;
  }

  const knowledge =
    opts.knowledge ?? loadKnowledgeLibrary(opts.contentRoot);

  if (opts.validate !== false) {
    const vr = validateDocifyLibrary({
      catalog: opts.catalog,
      useCases: opts.useCases,
      sequences: opts.sequences,
      knowledge,
      contentRoot: opts.contentRoot,
    });
    if (!vr.ok) {
      throw new Error(
        `Docify validation failed:\n${vr.errors.map((e) => `  - ${e.code}: ${e.message}`).join("\n")}`,
      );
    }
  }

  const emitted = emitOpenKnowledge({
    outDir: out,
    agentDir: join(out, "agent"),
    site,
    catalog: opts.catalog,
    useCases: opts.useCases,
    knowledge,
    stamp,
  });

  // Copy use-case markdown into open agent tree
  for (const uc of manifestUseCases) {
    const src = join(out, uc.md);
    if (existsSync(src)) {
      write(join(out, "agent", "use-cases", `${uc.id}.md`), readFileSync(src, "utf8"));
    }
  }

  write(
    join(out, "knowledge.json"),
    JSON.stringify(
      {
        concepts: knowledge.concepts,
        guides: knowledge.guides,
        scenarios: knowledge.scenarios,
        decisions: knowledge.decisions,
        glossary: knowledge.glossary,
        visuals: knowledge.visuals,
        diagrams: knowledge.diagrams,
        plantuml: knowledge.plantuml || [],
        relationships: knowledge.relationships,
        tutorials: knowledge.tutorials,
        examples: knowledge.examples,
        sampleData: knowledge.sampleData,
        uiClients: knowledge.uiClients,
        apis: knowledge.apis,
      },
      null,
      2,
    ),
  );

  const manifest: AgentManifest = AgentManifestSchema.parse({
    version: 1,
    product: site.product,
    site: site.siteUrl,
    knowledgePackage: site.knowledgePackage,
    packageVersion: stamp.packageVersion,
    generatedAt: stamp.generatedAt,
    platformVersion: stamp.platformVersion,
    roles: opts.catalog.roles.map((r) => r.id),
    books: manifestBooks,
    useCases: manifestUseCases,
    library: libraryManifest,
    ...emitted.manifestExtras,
  });
  write(join(out, "agent-manifest.json"), JSON.stringify(manifest, null, 2));
  write(join(out, "agent", "agent-manifest.json"), JSON.stringify(manifest, null, 2));

  // Build-time PlantUML → local SVG assets
  if ((knowledge.plantuml || []).length) {
    renderPlantUmlAssetsOrStub(
      knowledge.plantuml.map((p) => ({ id: p.id, code: p.code })),
      join(out, "assets"),
    );
  }

  // Human HTML templates for knowledge types + search/explore
  await writeKnowledgeSitePages(out, site, knowledge, write);

  // Mirror open Markdown paths at site root for portable downloads (SEARCH.json paths)
  for (const name of [
    "concepts",
    "guides",
    "scenarios",
    "decisions",
    "diagrams",
    "tutorials",
    "examples",
    "glossary",
    "visuals",
    "sample-data",
    "apis",
    "ui",
    "indexes",
    "packs",
    "use-cases",
  ]) {
    const src = join(out, "agent", name);
    if (existsSync(src)) {
      cpSync(src, join(out, name), { recursive: true });
    }
  }

  // Site pages + book landings
  const sitePagesDir =
    opts.sitePagesDir ?? join(opts.contentRoot, "site-pages");
  let loadedPages: LoadedSitePage[] = [];
  if (existsSync(sitePagesDir)) {
    loadedPages = loadSitePages(sitePagesDir, {
      contentRoot: opts.contentRoot,
      catalog: opts.catalog,
    });
  }

  const pagesManifest: PagesManifest = { version: 1, pages: [] };
  const landingsByBook = new Map<string, LoadedSitePage>();

  for (const loaded of loadedPages) {
    if (loaded.page.page === "book-landing" && loaded.page.bookId) {
      landingsByBook.set(loaded.page.bookId, loaded);
      continue;
    }
    const file = routeToFile(loaded.page.route);
    const html = await renderSitePageHtml(loaded, {
      site,
      catalog: opts.catalog,
      libraryDownloads: {
        md: libraryManifest.md,
        pdf: libraryManifest.pdf,
      },
    });
    write(join(out, file), html);
    pagesManifest.pages.push({
      page: loaded.page.page,
      route: loaded.page.route,
      file,
      title: loaded.page.title,
    });
  }

  for (const book of opts.catalog.books) {
    const loaded = landingsByBook.get(book.id) ?? null;
    const route = `/books/${book.id}`;
    const file = routeToFile(route);
    const mBook = manifestBooks.find((b) => b.id === book.id);
    const html = await renderBookLandingHtml(loaded, {
      site,
      catalog: opts.catalog,
      book,
      downloads: mBook
        ? { md: mBook.md, pdf: mBook.pdf }
        : undefined,
    });
    write(join(out, file), html);
    pagesManifest.pages.push({
      page: "book-landing",
      route,
      file,
      title: book.title,
      bookId: book.id,
    });
  }

  write(join(out, "pages.json"), JSON.stringify(pagesManifest, null, 2));

  // Copy present screenshots into the bundle when @x12i/docify-screenshots is available
  try {
    const { createRequire } = await import("node:module");
    const require = createRequire(import.meta.url);
    // Prefer sibling package in monorepo, else installed module
    let collect: ((root: string, dest: string) => { copied: string[]; missing: string[] }) | null =
      null;
    try {
      const mod = await import(
        new URL("../docify-screenshots/dist/index.js", import.meta.url).href
      );
      collect = mod.collectScreenshotsForBundle;
    } catch {
      try {
        const mod = require("@x12i/docify-screenshots") as {
          collectScreenshotsForBundle: typeof collect;
        };
        collect = mod.collectScreenshotsForBundle;
      } catch {
        collect = null;
      }
    }
    if (collect) {
      const shotResult = collect(opts.contentRoot, join(out, "screenshots"));
      write(join(out, "screenshots-status.json"), JSON.stringify(shotResult, null, 2));
    }
  } catch {
    // screenshots package optional
  }

  return { manifest, missing };
}

export function copyBundleInto(srcBundle: string, dest: string) {
  ensureDir(dest);
  cpSync(srcBundle, dest, { recursive: true });
}
