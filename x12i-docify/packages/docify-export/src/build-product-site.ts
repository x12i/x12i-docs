/**
 * Build product mini-site static tree (FR-8).
 */
import {
  cpSync,
  existsSync,
  mkdirSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  assertValidProductSite,
  loadProductSite,
  resolveProductSiteRoot,
  type ProductSiteModel,
} from "@x12i/docify-core";
import { renderProductPage } from "@x12i/docify-product-site";
import { resolveKnowledgePackageVersion, resolvePlatformVersion } from "./docs-stamp.js";
import { renderPlantUmlAssetsOrStub } from "./plantuml.js";

export const REQUIRED_PRODUCT_SITE_ASSETS = [
  "assets/tokens.css",
  "assets/product-site.css",
  "assets/nav.js",
  "assets/copy.js",
];

function packageRoot(): string {
  return join(dirname(fileURLToPath(import.meta.url)), "..");
}

function resolveProductSitePkgDir(): string {
  // Prefer sibling monorepo package
  const sibling = join(packageRoot(), "..", "docify-product-site");
  if (existsSync(join(sibling, "src", "theme", "tokens.css"))) return sibling;
  try {
    const req = join(
      dirname(fileURLToPath(import.meta.url)),
      "..",
      "..",
      "docify-product-site",
    );
    if (existsSync(join(req, "src", "theme", "tokens.css"))) return req;
  } catch {
    /* ignore */
  }
  throw new Error("Cannot find @x12i/docify-product-site package directory");
}

function routeToFile(route: string): string {
  if (route === "/" || route === "") return "index.html";
  const clean = route.replace(/^\//, "").replace(/\/$/, "");
  return `${clean}.html`;
}

function agentMd(
  kind: string,
  id: string,
  title: string,
  summary: string,
  body?: string,
  copy?: { copyStatus?: string; source?: unknown },
): string {
  const copyLines = [
    copy?.copyStatus ? `copyStatus: ${copy.copyStatus}` : null,
    copy?.source
      ? `source: ${JSON.stringify(copy.source)}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");
  return `---
id: ${id}
type: ${kind}
title: ${title}
summary: ${summary}
${copyLines ? `${copyLines}\n` : ""}---

# ${title}

${summary}

${body || ""}
`;
}

export type BuildProductSiteOptions = {
  root: string;
  outDir: string;
  /** Optional knowledge package name for stamp. */
  knowledgePackage?: string;
};

export type BuildProductSiteResult = {
  outDir: string;
  pages: number;
  model: ProductSiteModel;
};

export function buildProductSite(
  opts: BuildProductSiteOptions,
): BuildProductSiteResult {
  const siteRoot = resolveProductSiteRoot(opts.root);
  const model = loadProductSite(siteRoot);
  assertValidProductSite(model);

  const outDir = opts.outDir;
  mkdirSync(outDir, { recursive: true });
  mkdirSync(join(outDir, "assets"), { recursive: true });
  mkdirSync(join(outDir, "agent", "product-site"), { recursive: true });

  const pkgDir = resolveProductSitePkgDir();
  cpSync(
    join(pkgDir, "src", "theme", "tokens.css"),
    join(outDir, "assets", "tokens.css"),
  );
  // Prefer combined product-site.css; also copy components-extra if present
  const themeCss = existsSync(join(pkgDir, "src", "theme", "product-site.css"))
    ? join(pkgDir, "src", "theme", "product-site.css")
    : join(pkgDir, "src", "theme", "components-extra.css");
  cpSync(themeCss, join(outDir, "assets", "product-site.css"));
  cpSync(join(pkgDir, "src", "client", "nav.js"), join(outDir, "assets", "nav.js"));
  cpSync(join(pkgDir, "src", "client", "copy.js"), join(outDir, "assets", "copy.js"));
  if (existsSync(join(pkgDir, "src", "client", "plantuml.js"))) {
    cpSync(
      join(pkgDir, "src", "client", "plantuml.js"),
      join(outDir, "assets", "plantuml.js"),
    );
  }

  const generatedAt = new Date().toISOString();
  const packageVersion =
    resolveKnowledgePackageVersion(
      siteRoot,
      opts.knowledgePackage ||
        model.config.knowledgePackage ||
        "@x12i/docify",
    ) || "0.0.0";
  const platformVersion = resolvePlatformVersion() || "0.0.0";
  const stamp = { packageVersion, generatedAt, platformVersion };

  const stampedConfig = {
    ...model.config,
    packageVersion: stamp.packageVersion,
    generatedAt: stamp.generatedAt,
    updatedAt: stamp.generatedAt,
    platformVersion: stamp.platformVersion,
  };
  writeFileSync(
    join(outDir, "product-site.json"),
    JSON.stringify(stampedConfig, null, 2),
  );

  const version = {
    packageVersion: stamp.packageVersion,
    generatedAt: stamp.generatedAt,
    platformVersion: stamp.platformVersion,
  };

  const pagesManifest: {
    version: number;
    pages: Array<{ id: string; route: string; file: string; title: string; kind: string }>;
  } = { version: 1, pages: [] };

  // Collect plantuml sections for SVG render
  const plantumlInputs: Array<{ id: string; code: string }> = [];
  for (const page of model.pages) {
    for (const s of page.sections) {
      if (s.type === "plantuml") {
        const id = String(s.id);
        const code = String(s.code || "");
        if (id && code) plantumlInputs.push({ id, code });
      }
    }
  }
  if (plantumlInputs.length) {
    renderPlantUmlAssetsOrStub(plantumlInputs, join(outDir, "assets"));
  }

  for (const page of model.pages) {
    const file = routeToFile(page.route);
    const html = renderProductPage(page as never, {
      site: stampedConfig as never,
      model: model as never,
      page: page as never,
      route: page.route,
      assetBase: "/assets",
      version,
    });
    writeFileSync(join(outDir, file), html);
    pagesManifest.pages.push({
      id: page.id,
      route: page.route,
      file,
      title: page.title,
      kind: page.kind,
    });
  }
  writeFileSync(
    join(outDir, "product-pages.json"),
    JSON.stringify(pagesManifest, null, 2),
  );

  // Agent open MD
  const writeAgent = (
    sub: string,
    id: string,
    kind: string,
    title: string,
    summary: string,
    body?: string,
    copy?: { copyStatus?: string; source?: unknown },
  ) => {
    const dir = join(outDir, "agent", "product-site", sub);
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, `${id}.md`),
      agentMd(kind, id, title, summary, body, copy),
    );
  };

  for (const f of model.features) {
    writeAgent("features", f.id, "product-feature", f.title, f.summary, f.body, {
      copyStatus: f.copyStatus,
      source: f.source,
    });
  }
  for (const s of model.stories) {
    writeAgent("stories", s.id, "product-story", s.title, s.summary, s.body, {
      copyStatus: s.copyStatus,
      source: s.source,
    });
  }
  for (const v of model.values) {
    writeAgent("values", v.id, "product-value", v.title, v.summary, v.body, {
      copyStatus: v.copyStatus,
      source: v.source,
    });
  }
  for (const g of model.faq) {
    writeAgent(
      "faq",
      g.id,
      "product-faq",
      g.title,
      g.items.map((i) => i.q).join("; "),
      g.items.map((i) => `### ${i.q}\n\n${i.a}`).join("\n\n"),
      { copyStatus: g.copyStatus, source: g.source },
    );
  }
  for (const g of model.guides) {
    writeAgent("guides", g.id, "product-guide", g.title, g.summary, g.body, {
      copyStatus: g.copyStatus,
      source: g.source,
    });
  }
  for (const p of model.pages) {
    writeAgent("pages", p.id, "product-page", p.title, p.title, p.body, {
      copyStatus: p.copyStatus,
      source: p.source,
    });
  }

  const searchRecords = [
    ...model.features.map((f) => ({
      type: "product-feature",
      id: f.id,
      title: f.title,
      summary: f.summary,
      path: `agent/product-site/features/${f.id}.md`,
      webPath: f.href || "/features",
      surface: "product-site",
    })),
    ...model.stories.map((s) => ({
      type: "product-story",
      id: s.id,
      title: s.title,
      summary: s.summary,
      path: `agent/product-site/stories/${s.id}.md`,
      webPath: "/",
      surface: "product-site",
    })),
    ...model.values.map((v) => ({
      type: "product-value",
      id: v.id,
      title: v.title,
      summary: v.summary,
      path: `agent/product-site/values/${v.id}.md`,
      webPath: "/why",
      surface: "product-site",
    })),
    ...model.pages.map((p) => ({
      type: "product-page",
      id: p.id,
      title: p.title,
      summary: p.title,
      path: `agent/product-site/pages/${p.id}.md`,
      webPath: p.route,
      surface: "product-site",
    })),
  ];
  writeFileSync(
    join(outDir, "SEARCH.slice.json"),
    JSON.stringify({ records: searchRecords }, null, 2),
  );

  return { outDir, pages: model.pages.length, model };
}

export function verifyProductSiteAssets(distDir: string): {
  ok: boolean;
  missing: string[];
} {
  const missing: string[] = [];
  for (const rel of REQUIRED_PRODUCT_SITE_ASSETS) {
    if (!existsSync(join(distDir, rel))) missing.push(rel);
  }
  return { ok: missing.length === 0, missing };
}
