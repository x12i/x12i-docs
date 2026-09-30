#!/usr/bin/env node
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildProductSite,
  verifyProductSiteAssets,
  serveProductSite,
} from "../packages/docify-export/dist/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const scaffold = join(root, "packages", "docify-mini-site", "scaffold", "product-site");
const outDir = join(root, "dist", "product-site");

if (!existsSync(join(outDir, "index.html"))) {
  buildProductSite({ root: scaffold, outDir });
}
const verify = verifyProductSiteAssets(outDir);
if (!verify.ok) {
  console.error("Missing product-site assets:", verify.missing.join(", "));
  process.exit(1);
}

const port = Number(process.env.PORT || 4175);
const { url } = await serveProductSite({
  distDir: outDir,
  port,
  open: !process.argv.includes("--no-open"),
  smoke: !process.argv.includes("--no-smoke"),
});
console.log(`Product mini-site → ${url}`);
// keep alive
await new Promise(() => {});
