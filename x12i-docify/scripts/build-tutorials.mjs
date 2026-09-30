#!/usr/bin/env node
/** Thin orchestrator: ensure tutorial artifacts are present after a docs build. */
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(process.argv[2] || join(dirname(fileURLToPath(import.meta.url)), ".."));
const bundle = join(root, "dist", "bundle");
const checks = [
  join(bundle, "INDEX.md"),
  join(bundle, "SEARCH.json"),
  join(bundle, "agent", "indexes", "tutorials.json"),
];
const missing = checks.filter((p) => !existsSync(p));
if (missing.length) {
  console.error("build-tutorials: run build-bundle first; missing:\n" + missing.join("\n"));
  process.exit(1);
}
console.log("build-tutorials OK — tutorial indexes present in bundle");
