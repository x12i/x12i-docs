#!/usr/bin/env node
/** Thin wrapper — product mini-site Cloudflare publish via `docify publish product-site`. */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = join(root, "x12i-docify", "packages", "docify", "dist", "cli.js");
const library = join(root, "magit-sdk-usecase");
const pass = process.argv.slice(2);
const action = pass[0] && !pass[0].startsWith("-") ? pass[0] : "deploy";
const rest = pass[0] && !pass[0].startsWith("-") ? pass.slice(1) : pass;

const r = spawnSync(
  process.execPath,
  [cli, "publish", "product-site", action, library, ...rest],
  {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      CLOUDFLARE_ACCOUNT_ID:
        process.env.CLOUDFLARE_ACCOUNT_ID || "f3ad7fe7ee103c7d02672f012aefb100",
    },
  },
);
process.exit(r.status ?? 1);
