#!/usr/bin/env node
/** Thin wrapper — Cloudflare adapter lives in @x12i/docify-export / `docify publish`. */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const cli = join(root, "x12i-docify", "packages", "docify", "dist", "cli.js");
const config = join(root, "docify.config.json");
const pass = process.argv.slice(2);

const r = spawnSync(
  process.execPath,
  [cli, "publish", ...pass, "--config", config],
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
