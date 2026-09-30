#!/usr/bin/env node
/**
 * Publish Docify packages bumped for product-site Cloudflare wiring.
 * Requires npm web login (2FA). Classic bypass-2FA tokens cannot publish.
 */
import { publishDocifyPackagesOrdered } from "../packages/docify-export/dist/release.js";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const result = publishDocifyPackagesOrdered({
  repoRoot,
  order: [
    "x12i-docify/packages/docify-export",
    "x12i-docify/packages/docify",
    "x12i-docify/packages/docify-docs",
  ],
  skipExisting: true,
});
console.log(JSON.stringify(result, null, 2));
if (result.failed) process.exit(1);
