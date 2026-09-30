#!/usr/bin/env node
/**
 * Thin wrapper — asset verification lives in @x12i/docify-export / `docify verify assets`.
 *
 *   node scripts/verify-web-assets.mjs [webDir]
 *   node scripts/verify-web-assets.mjs [webDir] --serve http://127.0.0.1:4174
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cli = join(root, "packages", "docify", "dist", "cli.js");
const r = spawnSync(process.execPath, [cli, "verify", "assets", ...process.argv.slice(2)], {
  cwd: root,
  stdio: "inherit",
});
process.exit(r.status ?? 1);
