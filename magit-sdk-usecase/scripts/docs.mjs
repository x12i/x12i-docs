#!/usr/bin/env node
/**
 * Thin product wrapper — orchestration lives in @x12i/docify-export.runDocifyDocs.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  injectServeGuard,
  runDocifyDocs,
  verifyWebAssets,
} from "../../x12i-docify/packages/docify-export/dist/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const mono = join(root, "..");
const platform = join(mono, "x12i-docify");
const web = join(root, "dist", "web");

const args = process.argv.slice(2);
const rebuild = args.includes("--rebuild");
const noOpen = args.includes("--no-open");
const portIdx = args.indexOf("--port");
const port = portIdx >= 0 ? args[portIdx + 1] : process.env.PORT || "4185";

function run(cmd, cmdArgs, cwd) {
  const r = spawnSync(cmd, cmdArgs, { cwd, stdio: "inherit", shell: false });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const needBuild =
  rebuild ||
  !existsSync(join(web, "catalog.json")) ||
  !existsSync(join(web, "index.html")) ||
  !existsSync(join(web, "pages.json"));

if (needBuild) {
  console.log("Building docify platform + Magit SDK use-case docs bundle…");
  run("npm", ["run", "build"], platform);
  run("npm", ["run", "build"], root);
}

injectServeGuard(web, {
  serveCommand: "npm run docs",
  projectDir: "magit-sdk-usecase",
});
const assets = verifyWebAssets(web);
if (!assets.ok) {
  console.error("Static asset check failed:");
  for (const i of assets.issues.slice(0, 20)) {
    console.error(`  - ${i.page} → ${i.ref} (${i.reason})`);
  }
  process.exit(1);
}

await runDocifyDocs({
  webDir: web,
  port: Number(port),
  open: !noOpen,
  smoke: !args.includes("--no-smoke"),
});
