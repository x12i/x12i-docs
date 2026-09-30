#!/usr/bin/env node
/** Screenshot helpers for Memorix docs (wraps @x12i/docify-shots). */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const bin = join(
  root,
  "..",
  "x12i-docify",
  "packages",
  "docify-screenshots",
  "bin",
  "docify-shots.js",
);

if (!existsSync(bin)) {
  console.error("Build screenshots package first: npm run build --prefix ../x12i-docify/packages/docify-screenshots");
  process.exit(1);
}

const args = process.argv.slice(2);
const cmd = args[0] || "status";
const rest = args.slice(1);
const r = spawnSync(
  process.execPath,
  [bin, cmd, root, ...rest],
  { stdio: "inherit" },
);
process.exit(r.status ?? 1);
