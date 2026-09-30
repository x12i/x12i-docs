#!/usr/bin/env node
/**
 * Build the dogfood / scaffold product mini-site into dist/product-site.
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildProductSite, verifyProductSiteAssets } from "../packages/docify-export/dist/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const scaffold = join(root, "packages", "docify-mini-site", "scaffold", "product-site");
const outDir = join(root, "dist", "product-site");

const result = buildProductSite({ root: scaffold, outDir });
const verify = verifyProductSiteAssets(outDir);
if (!verify.ok) {
  console.error("Missing product-site assets:", verify.missing.join(", "));
  process.exit(1);
}
console.log(`Product site built: ${result.pages} pages → ${outDir}`);
