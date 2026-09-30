#!/usr/bin/env node
/**
 * Build Memorix docs content bundle + static web deploy tree.
 * Uses platform assembleWebTree / injectServeGuard / verifyWebAssets.
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync, writeFileSync } from "node:fs";
import {
  loadCatalog,
  loadUseCases,
  loadSequences,
  loadSiteConfig,
} from "../../x12i-docify/packages/docify-core/dist/index.js";
import {
  assembleWebTree,
  buildContentBundle,
  injectServeGuard,
  verifyWebAssets,
} from "../../x12i-docify/packages/docify-export/dist/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const platform = join(root, "..", "x12i-docify", "packages");
const outDir = join(root, "dist", "bundle");
const webOut = join(root, "dist", "web");
const theme = join(platform, "docify-theme");
const webPublic = join(platform, "docify-web", "public");

const catalog = loadCatalog(join(root, "data", "catalog.json"));
const useCases = loadUseCases(join(root, "data", "use-cases.json"));
const site = loadSiteConfig(join(root, "data", "site.json"));
const sequencesPath = join(root, "data", "sequences.json");
const sequences = existsSync(sequencesPath) ? loadSequences(sequencesPath) : undefined;

console.log("Building content bundle…");
await buildContentBundle({
  contentRoot: root,
  outDir,
  catalog,
  useCases,
  site,
  sequences,
  sitePagesDir: join(root, "site-pages"),
  themeBookCss: join(theme, "book.css"),
  themeSiteCss: join(theme, "site.css"),
  themeExtrasCss: join(theme, "extras.css"),
  tryPdf: process.env.EBOOKS_PDF !== "0" && process.env.DOCIFY_PDF !== "0",
});

console.log("Assembling web deploy tree…");
assembleWebTree({ bundleDir: outDir, webOut, publicDir: webPublic });

const guard = injectServeGuard(webOut, {
  serveCommand: "npm run docs",
  projectDir: "memorix-docs",
});

const assets = verifyWebAssets(webOut);
if (!assets.ok) {
  if (assets.issues.length) {
    console.error(`Broken asset references (${assets.issues.length}):`);
    for (const i of assets.issues.slice(0, 20)) {
      console.error(`  - ${i.page} → ${i.ref} (${i.reason})`);
    }
  }
  if (assets.unguarded.length) {
    console.error(`Pages missing the file:// serve notice (${assets.unguarded.length}):`);
    for (const p of assets.unguarded.slice(0, 20)) console.error(`  - ${p}`);
  }
  process.exit(1);
}
if (assets.warnings.length) {
  console.warn(`Missing images (${assets.warnings.length}) — see screenshots-status.json`);
}

writeFileSync(
  join(root, "dist", "bundle-ready.json"),
  JSON.stringify({ ok: true, outDir, webOut, at: new Date().toISOString() }, null, 2),
);

console.log(`Bundle: ${outDir}`);
console.log(`Web:    ${webOut}`);
console.log(`Serve guard: ${guard.injected.length} pages`);
console.log(`Assets: ${assets.pages} pages, ${assets.checked} refs OK`);
console.log("Done.");
